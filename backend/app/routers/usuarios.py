
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.conexion import get_db

from app.schemas.usuario import (
    UsuarioAdminOut,
    UsuarioEstadoActualizar,
    UsuarioRolActualizar,
)

from app.services.usuario_service import (
    listar_usuarios,
    actualizar_estado_usuario,
    cambiar_rol_usuario,
    eliminar_usuario,
)

from app.services.seguridad import exigir_permiso


router = APIRouter(
    prefix="/usuarios",
    tags=["Usuarios"],
)


# CONSULTAR USUARIOS
@router.get("/", response_model=list[UsuarioAdminOut])
def consultar_usuarios(
    db: Session = Depends(get_db),
    usuario=Depends(exigir_permiso("usuarios", "leer")),
):
    return listar_usuarios(db)


# ACTIVAR O DESACTIVAR USUARIOS
@router.patch("/{usuario_id}/estado")
def cambiar_estado_usuario(
    usuario_id: int,
    datos: UsuarioEstadoActualizar,
    db: Session = Depends(get_db),
    usuario_actual=Depends(exigir_permiso("usuarios", "actualizar")),
):
    return actualizar_estado_usuario(
        db,
        usuario_id,
        datos.activo,
        usuario_actual,
    )


# CAMBIAR ROL DE UN USUARIO
@router.patch("/{usuario_id}/rol")
def actualizar_rol_usuario(
    usuario_id: int,
    datos: UsuarioRolActualizar,
    db: Session = Depends(get_db),
    usuario_actual=Depends(exigir_permiso("usuarios", "actualizar")),
):
    return cambiar_rol_usuario(
        db,
        usuario_id,
        datos.rol,
        usuario_actual,
    )


# ELIMINAR USUARIO
@router.delete("/{usuario_id}")
def borrar_usuario(
    usuario_id: int,
    db: Session = Depends(get_db),
    usuario_actual=Depends(exigir_permiso("usuarios", "eliminar")),
):
    return eliminar_usuario(
        db,
        usuario_id,
        usuario_actual,
    )
