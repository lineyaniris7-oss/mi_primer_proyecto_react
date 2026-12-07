from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.models.modelos import Usuario
from app.services.seguridad import obtener_usuario_actual
from app.services.dashboard_service import (
    obtener_estadisticas_dashboard,
)


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get("/admin")
def dashboard_administrador(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual),
):
    rol = (
        usuario.rol.nombre.strip().casefold()
        if usuario.rol
        else ""
    )

    if rol != "administrador":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para consultar este dashboard.",
        )

    return obtener_estadisticas_dashboard(db)