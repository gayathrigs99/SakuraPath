import hashlib
import hmac
import os
import secrets
from datetime import datetime, timedelta, timezone

from dotenv import load_dotenv
from fastapi import HTTPException
from jose import JWTError, jwt

from src.enums.level_and_comp_status import UserStatus, UserType
from src.models.auth_class import LoginRequest, RegistrationRequest
from src.models.sakura_models import SakuraUsers
from src.postgres.postgres_manager import PostgresManager

# Load local development settings before reading the signing secret.
load_dotenv()

JWT_SECRET = os.getenv("JWT_SECRET")
JWT_ALGORITHM = "HS256"
TOKEN_HOURS = 12
PASSWORD_HASH_ROUNDS = 310_000

if not JWT_SECRET:
    raise RuntimeError("JWT_SECRET is not configured")


def hash_password(password: str) -> str:
    """Hash a password with a unique random salt using PBKDF2-SHA256."""
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt, PASSWORD_HASH_ROUNDS
    )
    return f"{salt.hex()}${digest.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    """Verify a password against the salt and PBKDF2 digest stored in the DB."""
    try:
        salt_hex, expected_digest = stored_hash.split("$", 1)
        actual_digest = hashlib.pbkdf2_hmac(
            "sha256",
            password.encode("utf-8"),
            bytes.fromhex(salt_hex),
            PASSWORD_HASH_ROUNDS,
        )
        return hmac.compare_digest(actual_digest.hex(), expected_digest)
    except (ValueError, TypeError, AttributeError):
        return False


def create_access_token(user_id: str) -> str:
    expires_at = datetime.now(timezone.utc) + timedelta(hours=TOKEN_HOURS)
    return jwt.encode(
        {"sub": user_id, "exp": expires_at},
        JWT_SECRET,
        algorithm=JWT_ALGORITHM,
    )


def user_registration(registration_details: RegistrationRequest) -> dict:
    email = str(registration_details.email).strip().lower()
    name = registration_details.name.strip()
    if not name:
        raise HTTPException(status_code=422, detail="Name is required")

    db = PostgresManager.get_instance()
    with db.session_scope() as session:
        existing_user = session.query(SakuraUsers).filter_by(email=email).first()
        if existing_user:
            raise HTTPException(status_code=409, detail="Email is already registered")

        user = SakuraUsers(
            email=email,
            name=name,
            password_hash=hash_password(registration_details.password),
            user_type=UserType.LEARNER,
            language_level=registration_details.level,
            status=UserStatus.ACTIVE,
            created_at=datetime.now(timezone.utc).replace(tzinfo=None),
        )
        session.add(user)
        session.flush()

        return {
            "user_id": str(user.user_id),
            "name": user.name,
            "email": user.email,
        }


def user_login(login_details: LoginRequest) -> dict:
    email = str(login_details.email).strip().lower()
    db = PostgresManager.get_instance()
    with db.session_scope() as session:
        user = session.query(SakuraUsers).filter_by(email=email).first()
        if not user or not verify_password(login_details.password, user.password_hash):
            raise HTTPException(status_code=401, detail="Invalid email or password")

        if user.status != UserStatus.ACTIVE:
            raise HTTPException(status_code=403, detail="This account is not active")

        user.last_login = datetime.now(timezone.utc).replace(tzinfo=None)
        return {
            "access_token": create_access_token(str(user.user_id)),
            "token_type": "bearer",
            "user": {
                "user_id": str(user.user_id),
                "name": user.name,
                "email": user.email,
            },
        }


def get_user_id_from_token(token: str) -> str:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid login token")
        return user_id
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired login token")


def get_user_from_token(token: str) -> SakuraUsers:
    user_id = get_user_id_from_token(token)
    db = PostgresManager.get_instance()
    with db.session_scope() as session:
        user = session.query(SakuraUsers).filter_by(user_id=user_id).first()
        if not user:
            raise HTTPException(status_code=401, detail="User account was not found")
        session.expunge(user)
        return user
