
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.models.modelos import Usuario
from app.services.seguridad import obtener_usuario_actual
from app.services.dashboard_empleado_service import (
    obtener_estadisticas_dashboard_empleado,
)


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get("/empleado")
def obtener_dashboard_empleado(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual),
):
    rol = (
        usuario.rol.nombre.strip().casefold()
        if usuario.rol and usuario.rol.nombre
        else ""
    )

    if rol != "empleado":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Este dashboard está disponible únicamente para empleados."
        )

    return obtener_estadisticas_dashboard_empleado(
        db=db,
        usuario=usuario
    )
