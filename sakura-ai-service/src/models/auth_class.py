from pydantic import BaseModel, EmailStr, Field
from src.enums.level_and_comp_status import LanguageLevel


class RegistrationRequest(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    level: LanguageLevel


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
