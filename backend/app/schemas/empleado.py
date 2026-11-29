from pydantic import BaseModel, EmailStr, Field


class EmpleadoCreate(BaseModel):
    nombre: str = Field(min_length=2, max_length=40)
    apellido: str = Field(min_length=2, max_length=40)
    correo: EmailStr = Field(max_length=60)
    contrasena: str = Field(min_length=10, max_length=64)
