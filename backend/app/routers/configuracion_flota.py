from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.schemas.configuracion_flota import (
    ConfiguracionFlotaCreate,
    ConfiguracionFlotaActualizar,
    ConfiguracionFlotaOut,
)
from app.services import configuracion_flota_service
from app.services.seguridad import exigir_permiso


router = APIRouter(
    prefix="/flota",
    tags=["Configuración de flota"],
)


# Consultar configuración de la flota
@router.get(
    "/configuracion",
    response_model=ConfiguracionFlotaOut,
    dependencies=[Depends(exigir_permiso("servicios", "leer"))],
)
def consultar_configuracion_flota(
    db: Session = Depends(get_db),
):
    return configuracion_flota_service.obtener_configuracion_flota(db)


# Crear configuración inicial
@router.post(
    "/configuracion",
    response_model=ConfiguracionFlotaOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(exigir_permiso("servicios", "crear"))],
)
def crear_configuracion_flota(
    datos: ConfiguracionFlotaCreate,
    db: Session = Depends(get_db),
):
    return configuracion_flota_service.crear_configuracion_flota(
        db, datos
    )


# Actualizar configuración existente
@router.put(
    "/configuracion",
    response_model=ConfiguracionFlotaOut,
    dependencies=[Depends(exigir_permiso("servicios", "actualizar"))],
)
def actualizar_configuracion_flota(
    datos: ConfiguracionFlotaActualizar,
    db: Session = Depends(get_db),
):
    return configuracion_flota_service.actualizar_configuracion_flota(
        db, datos
    )