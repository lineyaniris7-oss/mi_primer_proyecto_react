
from fastapi import APIRouter, Depends, status, UploadFile, File
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.schemas.servicio import (
    ServicioCreate,
    ServicioActualizar,
    ServicioOut,
)
from app.services import servicio_service
from app.services import almacenamiento_service
from app.services.seguridad import (
    exigir_permiso,
    obtener_usuario_actual,
)


router = APIRouter(
    prefix="/servicios",
    tags=["Servicios"],
)


# ==========================================
# CONSULTAS PUBLICAS
# ==========================================

# Consultar servicios activos sin iniciar sesión
@router.get(
    "/publicos/",
    response_model=list[ServicioOut],
)
def listar_servicios_publicos(
    db: Session = Depends(get_db),
):
    return servicio_service.listar_servicios(db)


# Consultar un servicio activo sin iniciar sesión
@router.get(
    "/publicos/{servicio_id}",
    response_model=ServicioOut,
)
def obtener_servicio_publico(
    servicio_id: int,
    db: Session = Depends(get_db),
):
    return servicio_service.obtener_servicio(db, servicio_id)


# ==========================================
# CONSULTAS PRIVADAS
# ==========================================

# Consultar todos los servicios
@router.get(
    "/",
    response_model=list[ServicioOut],
    dependencies=[Depends(exigir_permiso("servicios", "leer"))],
)
def listar_servicios(
    db: Session = Depends(get_db),
):
    return servicio_service.listar_servicios(db)


# Consultar un servicio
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


# ==========================================
# SUBIR IMAGENES DE SERVICIOS
# ==========================================

@router.post(
    "/imagenes",
    dependencies=[Depends(exigir_permiso("servicios", "crear"))],
)
async def subir_imagen_servicio(
    archivo: UploadFile = File(...),
):
    url = await almacenamiento_service.subir_imagen_servicio(
        archivo
    )

    return {
        "mensaje": "Imagen subida correctamente.",
        "url": url,
    }


# ==========================================
# CREAR UN SERVICIO
# ==========================================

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


# ==========================================
# ACTUALIZAR UN SERVICIO
# ==========================================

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


# ==========================================
# DESACTIVAR UN SERVICIO
# ==========================================

@router.delete(
    "/{servicio_id}",
    dependencies=[Depends(exigir_permiso("servicios", "eliminar"))],
)
def eliminar_servicio(
    servicio_id: int,
    db: Session = Depends(get_db),
    usuario=Depends(obtener_usuario_actual),
):
    return servicio_service.eliminar_servicio(
        db, servicio_id, usuario
    )
