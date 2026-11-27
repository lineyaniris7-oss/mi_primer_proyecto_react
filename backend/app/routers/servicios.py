
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.schemas.servicio import (
    ServicioCreate,
    ServicioActualizar,
    ServicioOut,
)
from app.services import servicio_service
from app.services.seguridad import exigir_permiso


router = APIRouter(
    prefix="/servicios",
    tags=["Servicios"],
)


# CONSULTAR TODOS LOS SERVICIOS
@router.get(
    "/",
    response_model=list[ServicioOut],
    dependencies=[Depends(exigir_permiso("servicios", "leer"))],
)
def listar_servicios(db: Session = Depends(get_db)):
    return servicio_service.listar_servicios(db)


# CONSULTAR UN SERVICIO
@router.get(
    "/{servicio_id}",
    response_model=ServicioOut,
    dependencies=[Depends(exigir_permiso("servicios", "leer"))],
)
def obtener_servicio(
    servicio_id: int,
    db: Session = Depends(get_db),
):
    return servicio_service.obtener_servicio(db, servicio_id)


# CREAR UN SERVICIO
@router.post(
    "/",
    response_model=ServicioOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(exigir_permiso("servicios", "crear"))],
)
def crear_servicio(
    datos: ServicioCreate,
    db: Session = Depends(get_db),
):
    return servicio_service.crear_servicio(db, datos)


# ACTUALIZAR UN SERVICIO
@router.put(
    "/{servicio_id}",
    response_model=ServicioOut,
    dependencies=[Depends(exigir_permiso("servicios", "actualizar"))],
)
def actualizar_servicio(
    servicio_id: int,
    datos: ServicioActualizar,
    db: Session = Depends(get_db),
):
    return servicio_service.actualizar_servicio(
        db, servicio_id, datos
    )


# DESACTIVAR UN SERVICIO
@router.delete(
    "/{servicio_id}",
    dependencies=[Depends(exigir_permiso("servicios", "eliminar"))],
)
def eliminar_servicio(
    servicio_id: int,
    db: Session = Depends(get_db),
):
    return servicio_service.eliminar_servicio(db, servicio_id)
