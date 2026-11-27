
from pydantic import BaseModel, EmailStr, Field


class EmpleadoCreate(BaseModel):
    correo: EmailStr = Field(max_length=60)
    contrasena: str = Field(min_length=10, max_length=64)
