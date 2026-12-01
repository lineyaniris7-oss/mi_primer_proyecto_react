
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.conexion import get_db

from app.schemas.usuario import (
    RolCrear,
    RolActualizar,
    RolEstadoActualizar,
    PermisoCrear,
    RolPermisosActualizar,
)

from app.services.rol_service import (
    crear_rol,
    listar_roles,
    actualizar_rol,
    cambiar_estado_rol,
    listar_permisos,
    crear_permiso,
    actualizar_permisos_rol,
)

from app.services.seguridad import exigir_permiso


router = APIRouter(
    prefix="/roles",
    tags=["Roles y permisos"],
)


# ==========================================
# CREAR ROL
# ==========================================

@router.post("/", status_code=status.HTTP_201_CREATED)
def registrar_rol(
    datos: RolCrear,
    db: Session = Depends(get_db),
    usuario=Depends(exigir_permiso("roles", "crear")),
):
    return crear_rol(db, datos)


# ==========================================
# CONSULTAR ROLES
# ==========================================

@router.get("/")
def consultar_roles(
    db: Session = Depends(get_db),
    usuario=Depends(exigir_permiso("roles", "leer")),
):
    return listar_roles(db)


# ==========================================
# ACTUALIZAR ROL
# ==========================================

@router.patch("/{rol_id}")
def modificar_rol(
    rol_id: int,
    datos: RolActualizar,
    db: Session = Depends(get_db),
    usuario=Depends(exigir_permiso("roles", "actualizar")),
):
    return actualizar_rol(db, rol_id, datos)


# ==========================================
# ACTIVAR O DESACTIVAR ROL
# ==========================================

@router.patch("/{rol_id}/estado")
def modificar_estado_rol(
    rol_id: int,
    datos: RolEstadoActualizar,
    db: Session = Depends(get_db),
    usuario=Depends(exigir_permiso("roles", "actualizar")),
):
    return cambiar_estado_rol(
        db,
        rol_id,
        datos.activo,
    )


# ==========================================
# CONSULTAR PERMISOS DISPONIBLES
# ==========================================

@router.get("/permisos")
def consultar_permisos(
    db: Session = Depends(get_db),
    usuario=Depends(exigir_permiso("permisos", "leer")),
):
    return listar_permisos(db)


# ==========================================
# CREAR PERMISO
# ==========================================

@router.post(
    "/permisos",
    status_code=status.HTTP_201_CREATED
)
def registrar_permiso(
    datos: PermisoCrear,
    db: Session = Depends(get_db),
    usuario=Depends(exigir_permiso("permisos", "crear")),
):
    return crear_permiso(db, datos)


# ==========================================
# ASIGNAR PERMISOS A UN ROL
# ==========================================

@router.put("/{rol_id}/permisos")
def modificar_permisos_rol(
    rol_id: int,
    datos: RolPermisosActualizar,
    db: Session = Depends(get_db),
    usuario=Depends(exigir_permiso("roles", "actualizar")),
):
    return actualizar_permisos_rol(
        db,
        rol_id,
        datos.permisos_ids,
    )
