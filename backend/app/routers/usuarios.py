
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.conexion import get_db

from app.schemas.usuario import (
    UsuarioAdminCrear,
    UsuarioAdminOut,
    UsuarioEstadoActualizar,
    UsuarioRolActualizar,
    UsuarioPermisoActualizar,
)

from app.services.usuario_service import (
    listar_usuarios,
    crear_usuario_admin,
    actualizar_estado_usuario,
    cambiar_rol_usuario,
    eliminar_usuario,
)

from app.services.usuario_permiso_service import (
    listar_permisos_usuario,
    actualizar_permiso_usuario,
    restaurar_permiso_usuario,
)

from app.services.seguridad import exigir_permiso


router = APIRouter(
    prefix="/usuarios",
    tags=["Usuarios"],
)


# ==========================================
# CREAR USUARIO DESDE EL PANEL ADMINISTRATIVO
# ==========================================

@router.post("/", status_code=status.HTTP_201_CREATED)
def registrar_usuario_admin(
    datos: UsuarioAdminCrear,
    db: Session = Depends(get_db),
    usuario_actual=Depends(exigir_permiso("usuarios", "crear")),
):
    return crear_usuario_admin(db, datos)


# ==========================================
# CONSULTAR USUARIOS
# ==========================================

@router.get("/", response_model=list[UsuarioAdminOut])
def consultar_usuarios(
    db: Session = Depends(get_db),
    usuario=Depends(exigir_permiso("usuarios", "leer")),
):
    return listar_usuarios(db)


# ==========================================
# ACTIVAR O DESACTIVAR USUARIOS
# ==========================================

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


# ==========================================
# CAMBIAR ROL DE UN USUARIO
# ==========================================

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


# ==========================================
# ELIMINAR USUARIO
# ==========================================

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


# ==========================================
# CONSULTAR PERMISOS DE UN USUARIO
# ==========================================

@router.get("/{usuario_id}/permisos")
def consultar_permisos_usuario(
    usuario_id: int,
    db: Session = Depends(get_db),
    usuario_actual=Depends(exigir_permiso("usuarios", "leer")),
):
    return listar_permisos_usuario(
        db,
        usuario_id,
    )


# ==========================================
# ASIGNAR O MODIFICAR PERMISO INDIVIDUAL
# ==========================================

@router.put("/{usuario_id}/permisos")
def modificar_permiso_usuario(
    usuario_id: int,
    datos: UsuarioPermisoActualizar,
    db: Session = Depends(get_db),
    usuario_actual=Depends(exigir_permiso("usuarios", "actualizar")),
):
    # Evitar que un usuario modifique sus propios permisos.
    if usuario_actual.id == usuario_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No puedes modificar tus propios permisos."
        )

    return actualizar_permiso_usuario(
        db,
        usuario_id,
        datos.permiso_id,
        datos.permitido,
    )


# ==========================================
# RESTAURAR PERMISO HEREDADO DEL ROL
# ==========================================

@router.delete("/{usuario_id}/permisos/{permiso_id}")
def restaurar_permisos_usuario(
    usuario_id: int,
    permiso_id: int,
    db: Session = Depends(get_db),
    usuario_actual=Depends(exigir_permiso("usuarios", "actualizar")),
):
    # Evitar que un usuario modifique sus propios permisos.
    if usuario_actual.id == usuario_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No puedes modificar tus propios permisos."
        )

    return restaurar_permiso_usuario(
        db,
        usuario_id,
        permiso_id,
    )
