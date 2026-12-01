
from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.models.modelos import Usuario
from app.schemas.evento import (
    EventoCreate,
    EventoActualizar,
    EventoOut,
)
from app.services import evento_service, almacenamiento_service
from app.services.seguridad import (
    exigir_permiso,
    obtener_usuario_actual,
)


router = APIRouter(
    prefix="/eventos",
    tags=["Eventos"],
)


def exigir_administrador(usuario: Usuario):
    rol = (
        usuario.rol.nombre.casefold()
        if usuario.rol and usuario.rol.nombre
        else ""
    )

    if rol != "administrador":
        from fastapi import HTTPException, status

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo el administrador puede realizar esta acción.",
        )


# ==========================================
# CONSULTAS PUBLICAS
# ==========================================

@router.get(
    "/publicos/",
    response_model=list[EventoOut],
)
def listar_eventos_publicos(
    db: Session = Depends(get_db),
):
    return evento_service.listar_eventos(
        db,
        solo_aprobados=True,
    )


@router.get(
    "/publicos/{evento_id}",
    response_model=EventoOut,
)
def obtener_evento_publico(
    evento_id: int,
    db: Session = Depends(get_db),
):
    return evento_service.obtener_evento(
        db,
        evento_id,
        solo_aprobados=True,
    )


# ==========================================
# CONSULTAR EVENTOS PENDIENTES
# ==========================================

@router.get(
    "/pendientes/",
    response_model=list[EventoOut],
    dependencies=[
        Depends(exigir_permiso("eventos", "leer"))
    ],
)
def listar_eventos_pendientes(
    usuario: Usuario = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db),
):
    exigir_administrador(usuario)

    return evento_service.listar_eventos_pendientes(db)


# ==========================================
# CONSULTAS PRIVADAS
# ==========================================

@router.get(
    "/",
    response_model=list[EventoOut],
    dependencies=[
        Depends(exigir_permiso("eventos", "leer"))
    ],
)
def listar_eventos(
    usuario: Usuario = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db),
):
    rol = (
        usuario.rol.nombre.casefold()
        if usuario.rol and usuario.rol.nombre
        else ""
    )

    return evento_service.listar_eventos(
        db,
        solo_aprobados=(rol != "administrador"),
    )


@router.get(
    "/{evento_id}",
    response_model=EventoOut,
    dependencies=[
        Depends(exigir_permiso("eventos", "leer"))
    ],
)
def obtener_evento(
    evento_id: int,
    usuario: Usuario = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db),
):
    rol = (
        usuario.rol.nombre.casefold()
        if usuario.rol and usuario.rol.nombre
        else ""
    )

    return evento_service.obtener_evento(
        db,
        evento_id,
        solo_aprobados=(rol != "administrador"),
    )


# ==========================================
# SUBIR IMÁGENES DE EVENTOS
# ==========================================

@router.post(
    "/imagenes",
    dependencies=[
        Depends(exigir_permiso("eventos", "crear"))
    ],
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
    dependencies=[
        Depends(exigir_permiso("eventos", "crear"))
    ],
)
def crear_evento(
    datos: EventoCreate,
    usuario: Usuario = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db),
):
    return evento_service.crear_evento(
        db,
        datos,
        usuario,
    )


# ==========================================
# APROBAR EVENTOS
# ==========================================

@router.patch(
    "/{evento_id}/aprobar",
    response_model=EventoOut,
    dependencies=[
        Depends(exigir_permiso("eventos", "actualizar"))
    ],
)
def aprobar_evento(
    evento_id: int,
    usuario: Usuario = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db),
):
    return evento_service.aprobar_evento(
        db,
        evento_id,
        usuario,
    )


# ==========================================
# ACTUALIZAR EVENTOS
# ==========================================

@router.put(
    "/{evento_id}",
    response_model=EventoOut,
    dependencies=[
        Depends(exigir_permiso("eventos", "actualizar"))
    ],
)
def actualizar_evento(
    evento_id: int,
    datos: EventoActualizar,
    usuario: Usuario = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db),
):
    return evento_service.actualizar_evento(
        db,
        evento_id,
        datos,
        usuario,
    )


# ==========================================
# DESACTIVAR EVENTOS
# ==========================================

@router.delete(
    "/{evento_id}",
    dependencies=[
        Depends(exigir_permiso("eventos", "eliminar"))
    ],
)
def eliminar_evento(
    evento_id: int,
    usuario: Usuario = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db),
):
    return evento_service.eliminar_evento(
        db,
        evento_id,
        usuario,
    )
