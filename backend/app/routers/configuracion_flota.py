
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.models.modelos import Usuario
from app.schemas.configuracion_flota import (
    ConfiguracionFlotaCreate,
    ConfiguracionFlotaActualizar,
    ConfiguracionFlotaOut,
)
from app.services import configuracion_flota_service
from app.services.seguridad import (
    exigir_permiso,
    obtener_usuario_actual,
)


router = APIRouter(
    prefix="/flota",
    tags=["Configuración de flota"],
)


# Consultar configuración de la flota
@router.get(
    "/configuracion",
    response_model=ConfiguracionFlotaOut,
    dependencies=[
        Depends(exigir_permiso("configuracion_flota", "leer"))
    ],
)
def consultar_configuracion_flota(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual),
):
    return configuracion_flota_service.obtener_configuracion_flota(
        db, usuario
    )


# Crear configuración inicial
@router.post(
    "/configuracion",
    response_model=ConfiguracionFlotaOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[
        Depends(exigir_permiso("configuracion_flota", "crear"))
    ],
)
def crear_configuracion_flota(
    datos: ConfiguracionFlotaCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual),
):
    return configuracion_flota_service.crear_configuracion_flota(
        db, datos, usuario
    )


# Actualizar configuración existente
@router.put(
    "/configuracion",
    response_model=ConfiguracionFlotaOut,
    dependencies=[
        Depends(exigir_permiso("configuracion_flota", "actualizar"))
    ],
)
def actualizar_configuracion_flota(
    datos: ConfiguracionFlotaActualizar,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual),
):
    return configuracion_flota_service.actualizar_configuracion_flota(
        db, datos, usuario
    )
