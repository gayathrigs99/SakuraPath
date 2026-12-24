from fastapi import APIRouter, Depends
from fastapi.security import OAuth2PasswordBearer
from src.models.auth_class import LoginRequest, RegistrationRequest
from src.service.auth_service import (
    get_user_from_token,
    get_user_id_from_token,
    user_registration,
    user_login,
)

auth_router = APIRouter(prefix="/auth")
oauth_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


@auth_router.post("/register", status_code=201)
def register(details: RegistrationRequest):
    return user_registration(details)


@auth_router.post("/login")
def login(details: LoginRequest):
    return user_login(details)


@auth_router.get("/me")
def get_current_user_id(token: str = Depends(oauth_scheme)):
    return {"user_id": get_user_id_from_token(token)}


def get_current_user(token: str = Depends(oauth_scheme)):
    return get_user_from_token(token)
