
from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.models.modelos import Usuario
from app.schemas.empleado import EmpleadoCreate
from app.services.empleado_service import (
    crear_empleado,
    listar_empleados,
    desactivar_empleado
)
from app.services.seguridad import obtener_usuario_actual


router = APIRouter(prefix="/empleados", tags=["Empleados"])


def verificar_administrador(usuario: Usuario):
    if usuario.rol.nombre != "Administrador":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo el administrador puede gestionar empleados."
        )


@router.post("/", status_code=status.HTTP_201_CREATED)
def registrar_empleado(
    datos: EmpleadoCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual)
):
    verificar_administrador(usuario)
    return crear_empleado(db, datos)


@router.get("/")
def consultar_empleados(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual)
):
    verificar_administrador(usuario)
    return listar_empleados(db)


@router.patch("/{empleado_id}/desactivar")
def desactivar(
    empleado_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual)
):
    verificar_administrador(usuario)
    return desactivar_empleado(db, empleado_id)
