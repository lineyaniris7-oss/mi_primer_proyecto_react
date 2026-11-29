
from datetime import datetime

from pydantic import BaseModel


class UsuarioAdminOut(BaseModel):
    id: int
    correo: str
    rol: str
    activo: bool
    creado_en: datetime | None = None
    nombre: str | None = None


class UsuarioEstadoActualizar(BaseModel):
    activo: bool


class UsuarioRolActualizar(BaseModel):
    rol: str
