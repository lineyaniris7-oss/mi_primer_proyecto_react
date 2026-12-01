
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

import bcrypt
import jwt
from jwt.exceptions import InvalidTokenError
from dotenv import load_dotenv

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.models.modelos import Usuario


load_dotenv(Path(__file__).resolve().parents[2] / ".env")

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITMO = "HS256"
MINUTOS_TOKEN = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))

if not SECRET_KEY:
    raise RuntimeError("No se encontró SECRET_KEY en el archivo .env")


esquema_bearer = HTTPBearer(auto_error=False)


# Permisos esenciales que el Administrador siempre debe conservar.
PERMISOS_ADMIN_ESENCIALES = {
    ("usuarios", "crear"),
    ("usuarios", "leer"),
    ("usuarios", "actualizar"),
    ("usuarios", "eliminar"),
    ("roles", "crear"),
    ("roles", "leer"),
    ("roles", "actualizar"),
    ("permisos", "crear"),
    ("permisos", "leer"),
}


# HASHEAR CONTRASEÑA
def hashear_password(password: str) -> str:
    return bcrypt.hashpw(
        password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")


# VERIFICAR CONTRASEÑA
def verificar_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(
            password.encode("utf-8"),
            password_hash.encode("utf-8")
        )
    except ValueError:
        return False


# CREAR TOKEN JWT
def crear_token(usuario_id: int, rol: str) -> str:
    expira = datetime.now(timezone.utc) + timedelta(
        minutes=MINUTOS_TOKEN
    )

    datos = {
        "sub": str(usuario_id),
        "rol": rol,
        "exp": expira
    }

    return jwt.encode(datos, SECRET_KEY, algorithm=ALGORITMO)


# OBTENER USUARIO AUTENTICADO
def obtener_usuario_actual(
    credenciales: HTTPAuthorizationCredentials = Depends(esquema_bearer),
    db: Session = Depends(get_db)
):
    if not credenciales:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Debes iniciar sesión.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        datos = jwt.decode(
            credenciales.credentials,
            SECRET_KEY,
            algorithms=[ALGORITMO]
        )

        usuario_id = int(datos.get("sub"))

    except (InvalidTokenError, ValueError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="El token es inválido o ha expirado.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    usuario = db.query(Usuario).filter(
        Usuario.id == usuario_id
    ).first()

    if not usuario or not usuario.activo:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="La cuenta no está disponible.",
        )

    if not usuario.rol or not usuario.rol.activo:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="El rol de esta cuenta no está activo.",
        )

    return usuario


# VERIFICAR PERMISOS DEL USUARIO
def exigir_permiso(modulo: str, accion: str):

    def verificar(
        usuario: Usuario = Depends(obtener_usuario_actual)
    ):

        # Identificar el rol Administrador.
        es_administrador = (
            usuario.rol.nombre.strip().casefold() == "administrador"
        )

        # El Administrador conserva siempre sus permisos esenciales.
        # Estos permisos no pueden ser bloqueados por personalizaciones.
        if es_administrador and (modulo, accion) in PERMISOS_ADMIN_ESENCIALES:
            return usuario

        # Buscar si el usuario tiene una personalización.
        permiso_personalizado = next(
            (
                asignacion
                for asignacion in usuario.permisos_personalizados
                if asignacion.permiso.modulo == modulo
                and asignacion.permiso.accion == accion
            ),
            None
        )

        # Si existe una personalización, tiene prioridad.
        if permiso_personalizado is not None:
            tiene_permiso = permiso_personalizado.permitido

        else:
            # Si no existe, se consulta el permiso del rol.
            tiene_permiso = any(
                permiso.modulo == modulo
                and permiso.accion == accion
                for permiso in usuario.rol.permisos
            )

        if not tiene_permiso:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tienes permiso para realizar esta acción."
            )

        return usuario

    return verificar
