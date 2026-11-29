
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.schemas.evento import (
    EventoCreate,
    EventoActualizar,
    EventoOut,
)
from app.services import evento_service
from app.services.seguridad import exigir_permiso
from fastapi import UploadFile, File
from app.services import almacenamiento_service


router = APIRouter(
    prefix="/eventos",
    tags=["Eventos"],
)


# ==========================================
# CONSULTAS PUBLICAS
# ==========================================

@router.get("/publicos/", response_model=list[EventoOut])
def listar_eventos_publicos(db: Session = Depends(get_db)):
    return evento_service.listar_eventos(db)


@router.get("/publicos/{evento_id}", response_model=EventoOut)
def obtener_evento_publico(
    evento_id: int,
    db: Session = Depends(get_db),
):
    return evento_service.obtener_evento(db, evento_id)


# ==========================================
# CONSULTAS PRIVADAS
# ==========================================

@router.get(
    "/",
    response_model=list[EventoOut],
    dependencies=[Depends(exigir_permiso("eventos", "leer"))],
)
def listar_eventos(db: Session = Depends(get_db)):
    return evento_service.listar_eventos(db)


@router.get(
    "/{evento_id}",
    response_model=EventoOut,
    dependencies=[Depends(exigir_permiso("eventos", "leer"))],
)
def obtener_evento(
    evento_id: int,
    db: Session = Depends(get_db),
):
    return evento_service.obtener_evento(db, evento_id)

# ==========================================
# SUBIR IMÁGENES DE EVENTOS
# ==========================================

@router.post(
    "/imagenes",
    dependencies=[Depends(exigir_permiso("eventos", "crear"))],
)
async def subir_imagen_evento(
    archivo: UploadFile = File(...),
):
    url = await almacenamiento_service.subir_imagen_evento(
        archivo
    )

    return {
        "mensaje": "Imagen subida correctamente.",
        "url": url,
    }

# ==========================================
# CREAR EVENTOS
# ==========================================

@router.post(
    "/",
    response_model=EventoOut,
    status_code=201,
    dependencies=[Depends(exigir_permiso("eventos", "crear"))],
)
def crear_evento(
    datos: EventoCreate,
    db: Session = Depends(get_db),
):
    return evento_service.crear_evento(db, datos)


# ==========================================
# ACTUALIZAR EVENTOS
# ==========================================

@router.put(
    "/{evento_id}",
    response_model=EventoOut,
    dependencies=[Depends(exigir_permiso("eventos", "actualizar"))],
)
def actualizar_evento(
    evento_id: int,
    datos: EventoActualizar,
    db: Session = Depends(get_db),
):
    return evento_service.actualizar_evento(db, evento_id, datos)


# ==========================================
# DESACTIVAR EVENTOS
# ==========================================

@router.delete(
    "/{evento_id}",
    dependencies=[Depends(exigir_permiso("eventos", "eliminar"))],
)
def eliminar_evento(
    evento_id: int,
    db: Session = Depends(get_db),
):
    return evento_service.eliminar_evento(db, evento_id)
