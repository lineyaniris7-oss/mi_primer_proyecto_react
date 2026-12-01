
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, ConfigDict


# ==========================================
# USUARIOS
# ==========================================

class UsuarioAdminCrear(BaseModel):
    nombre: str = Field(min_length=2, max_length=40)
    apellido: str = Field(min_length=2, max_length=40)
    correo: EmailStr
    password: str = Field(min_length=8, max_length=72)
    rol: str = Field(min_length=2, max_length=30)

    tipo_documento: str | None = Field(default=None, max_length=2)
    numero_documento: str | None = Field(default=None, max_length=12)
    direccion: str | None = Field(default=None, max_length=80)
    telefono: str | None = Field(default=None, max_length=10)


class UsuarioAdminOut(BaseModel):
    id: int
    correo: str
    rol: str
    activo: bool
    creado_en: datetime | None = None
    nombre: str | None = None

    model_config = ConfigDict(from_attributes=True)


class UsuarioEstadoActualizar(BaseModel):
    activo: bool


class UsuarioRolActualizar(BaseModel):
    rol: str


# ==========================================
# ROLES
# ==========================================

class RolCrear(BaseModel):
    nombre: str = Field(min_length=2, max_length=30)
    descripcion: str | None = Field(default=None, max_length=150)


class RolActualizar(BaseModel):
    nombre: str | None = Field(default=None, min_length=2, max_length=30)
    descripcion: str | None = Field(default=None, max_length=150)


class RolEstadoActualizar(BaseModel):
    activo: bool


class RolOut(BaseModel):
    id: int
    nombre: str
    descripcion: str | None = None
    activo: bool

    model_config = ConfigDict(from_attributes=True)


# ==========================================
# PERMISOS
# ==========================================

class PermisoCrear(BaseModel):
    modulo: str = Field(min_length=2, max_length=30)
    accion: str = Field(min_length=2, max_length=20)


class PermisoOut(BaseModel):
    id: int
    modulo: str
    accion: str

    model_config = ConfigDict(from_attributes=True)


class RolPermisosActualizar(BaseModel):
    permisos_ids: list[int]


# ==========================================
# PERMISOS PERSONALIZADOS DE USUARIOS
# ==========================================

class UsuarioPermisoActualizar(BaseModel):
    permiso_id: int
    permitido: bool


class UsuarioPermisoOut(BaseModel):
    permiso_id: int
    modulo: str
    accion: str
    permitido: bool
