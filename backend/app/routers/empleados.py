
from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.models.modelos import Usuario
from app.schemas.empleado import EmpleadoCreate
from app.services.empleado_service import (
    crear_empleado,
    listar_empleados,
    desactivar_empleado,
)
from app.services.seguridad import (
    exigir_permiso,
)


router = APIRouter(
    prefix="/empleados",
    tags=["Empleados"],
)


# VERIFICAR RESTRICCIÓN OBLIGATORIA DE ADMINISTRADOR
def verificar_administrador(usuario: Usuario):
    rol = (
        usuario.rol.nombre.strip().casefold()
        if usuario and usuario.rol
        else ""
    )

    if rol != "administrador":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo el administrador puede gestionar empleados.",
        )


# REGISTRAR EMPLEADO
@router.post(
    "/",
    status_code=status.HTTP_201_CREATED,
)
def registrar_empleado(
    datos: EmpleadoCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("empleados", "crear")
    ),
):
    verificar_administrador(usuario)

    return crear_empleado(db, datos, usuario)


# CONSULTAR EMPLEADOS
@router.get("/")
def consultar_empleados(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("empleados", "leer")
    ),
):
    verificar_administrador(usuario)

    return listar_empleados(db, usuario)


# DESACTIVAR EMPLEADO
@router.patch("/{empleado_id}/desactivar")
def desactivar(
    empleado_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("empleados", "actualizar")
    ),
):
    verificar_administrador(usuario)

    return desactivar_empleado(
        db,
        empleado_id,
        usuario,
    )
