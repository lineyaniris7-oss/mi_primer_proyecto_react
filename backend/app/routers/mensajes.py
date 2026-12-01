
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.models.modelos import Usuario
from app.schemas.mensaje import (
    MensajeCreate,
    MensajeOut,
    RespuestaCreate,
)
from app.services import mensaje_service
from app.services.seguridad import (
    exigir_permiso,
    obtener_usuario_actual,
)


router = APIRouter(
    prefix="/mensajes",
    tags=["Mensajes y sugerencias"],
)


# ENVIAR MENSAJE
@router.post(
    "/",
    response_model=MensajeOut,
    status_code=status.HTTP_201_CREATED,
)
def crear_mensaje(
    datos: MensajeCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual),
):
    return mensaje_service.crear_mensaje(
        db,
        datos,
        usuario,
    )


# LISTAR MENSAJES
@router.get(
    "/",
    response_model=list[MensajeOut],
)
def listar_mensajes(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual),
):
    return mensaje_service.listar_mensajes(
        db,
        usuario,
    )


# CONSULTAR UN MENSAJE
@router.get(
    "/{mensaje_id}",
    response_model=MensajeOut,
)
def obtener_mensaje(
    mensaje_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual),
):
    return mensaje_service.obtener_mensaje(
        db,
        mensaje_id,
        usuario,
    )


# RESPONDER MENSAJE
@router.post(
    "/{mensaje_id}/respuestas",
    response_model=MensajeOut,
)
def responder_mensaje(
    mensaje_id: int,
    datos: RespuestaCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("mensajes", "responder")
    ),
):
    return mensaje_service.responder_mensaje(
        db,
        mensaje_id,
        datos,
        usuario,
    )


# ELIMINAR MENSAJE (SOLO ADMINISTRADOR)
@router.delete("/{mensaje_id}")
def eliminar_mensaje(
    mensaje_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("mensajes", "eliminar")
    ),
):
    return mensaje_service.eliminar_mensaje(
        db,
        mensaje_id,
        usuario,
    )


# ELIMINAR RESPUESTA (SOLO ADMINISTRADOR)
@router.delete(
    "/{mensaje_id}/respuestas/{respuesta_id}",
    response_model=MensajeOut,
)
def eliminar_respuesta(
    mensaje_id: int,
    respuesta_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("mensajes", "eliminar")
    ),
):
    return mensaje_service.eliminar_respuesta(
        db,
        mensaje_id,
        respuesta_id,
        usuario,
    )
