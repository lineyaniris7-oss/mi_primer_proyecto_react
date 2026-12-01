
from fastapi import HTTPException, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, joinedload

from app.models.modelos import (
    MensajeContacto,
    RespuestaMensaje,
    Usuario,
)
from app.schemas.mensaje import (
    MensajeCreate,
    RespuestaCreate,
)
from app.services.seguridad import exigir_permiso


ROLES_PERSONAL = ["administrador", "empleado"]


# OBTENER ROL NORMALIZADO
def obtener_rol(usuario: Usuario):
    if not usuario or not usuario.rol:
        return ""

    return usuario.rol.nombre.strip().casefold()


# CONSULTA CON RELACIONES
def consulta_mensajes_con_relaciones(db: Session):
    return db.query(MensajeContacto).options(
        joinedload(MensajeContacto.usuario),
        joinedload(MensajeContacto.respuestas).joinedload(
            RespuestaMensaje.autor
        ),
    )


# VERIFICAR PERSONAL AUTORIZADO
def verificar_personal(usuario: Usuario):
    if obtener_rol(usuario) not in ROLES_PERSONAL:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para realizar esta acción.",
        )


# VERIFICAR ADMINISTRADOR
def verificar_administrador(usuario: Usuario):
    if obtener_rol(usuario) != "administrador":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo el administrador puede realizar esta acción.",
        )


# VERIFICAR PERMISO EFECTIVO
def verificar_permiso_mensajes(usuario: Usuario, accion: str):
    exigir_permiso("mensajes", accion)(usuario)


# OBTENER NOMBRE COMPLETO
def obtener_nombre_usuario(usuario):
    if not usuario:
        return "Usuario no disponible"

    if obtener_rol(usuario) == "cliente" and usuario.cliente:
        nombre = " ".join(
            parte
            for parte in (
                usuario.cliente.nombre,
                usuario.cliente.apellido,
            )
            if parte
        ).strip()
    else:
        nombre = " ".join(
            parte
            for parte in (
                usuario.nombre,
                usuario.apellido,
            )
            if parte
        ).strip()

    return nombre or "Usuario"


# PREPARAR RESPUESTA SEGÚN EL ROL
def serializar_mensaje(mensaje, usuario):
    es_administrador = obtener_rol(usuario) == "administrador"

    respuestas = []

    for respuesta in mensaje.respuestas:
        respuestas.append({
            "id": respuesta.id,
            "mensaje_id": respuesta.mensaje_id,
            "autor_id": (
                respuesta.autor_id if es_administrador else None
            ),
            "contenido": respuesta.contenido,
            "creado_en": respuesta.creado_en,
            "autor_nombre": (
                obtener_nombre_usuario(respuesta.autor)
                if es_administrador
                else None
            ),
        })

    return {
        "id": mensaje.id,
        "usuario_id": mensaje.usuario_id,
        "asunto": mensaje.asunto,
        "contenido": mensaje.contenido,
        "estado": mensaje.estado,
        "creado_en": mensaje.creado_en,
        "usuario_nombre": obtener_nombre_usuario(mensaje.usuario),
        "usuario_correo": (
            mensaje.usuario.correo if mensaje.usuario else ""
        ),
        "respuestas": respuestas,
    }


# CREAR MENSAJE
def crear_mensaje(
    db: Session,
    datos: MensajeCreate,
    usuario: Usuario,
):
    try:
        mensaje = MensajeContacto(
            usuario_id=usuario.id,
            asunto=datos.asunto,
            contenido=datos.contenido,
            estado="pendiente",
        )

        db.add(mensaje)
        db.commit()
        db.refresh(mensaje)

        return obtener_mensaje(db, mensaje.id, usuario)

    except HTTPException:
        db.rollback()
        raise

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible enviar el mensaje.",
        )


# LISTAR MENSAJES
def listar_mensajes(db: Session, usuario: Usuario):
    rol = obtener_rol(usuario)
    consulta = consulta_mensajes_con_relaciones(db)

    if rol == "cliente":
        consulta = consulta.filter(
            MensajeContacto.usuario_id == usuario.id
        )

    elif rol in ROLES_PERSONAL:
        verificar_permiso_mensajes(usuario, "responder")

    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para consultar los mensajes.",
        )

    mensajes = consulta.order_by(
        MensajeContacto.creado_en.desc()
    ).all()

    return [
        serializar_mensaje(mensaje, usuario)
        for mensaje in mensajes
    ]


# OBTENER UN MENSAJE
def obtener_mensaje(
    db: Session,
    mensaje_id: int,
    usuario: Usuario,
):
    rol = obtener_rol(usuario)

    consulta = consulta_mensajes_con_relaciones(db).filter(
        MensajeContacto.id == mensaje_id
    )

    if rol == "cliente":
        consulta = consulta.filter(
            MensajeContacto.usuario_id == usuario.id
        )

    elif rol in ROLES_PERSONAL:
        verificar_permiso_mensajes(usuario, "responder")

    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para consultar este mensaje.",
        )

    mensaje = consulta.first()

    if not mensaje:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Mensaje no encontrado.",
        )

    return serializar_mensaje(mensaje, usuario)


# RESPONDER MENSAJE
def responder_mensaje(
    db: Session,
    mensaje_id: int,
    datos: RespuestaCreate,
    usuario: Usuario,
):
    verificar_personal(usuario)
    verificar_permiso_mensajes(usuario, "responder")

    try:
        mensaje = (
            db.query(MensajeContacto)
            .filter(MensajeContacto.id == mensaje_id)
            .with_for_update()
            .first()
        )

        if not mensaje:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Mensaje no encontrado.",
            )

        respuesta = RespuestaMensaje(
            mensaje_id=mensaje.id,
            autor_id=usuario.id,
            contenido=datos.contenido,
        )

        db.add(respuesta)
        mensaje.estado = "respondido"

        db.commit()

        return obtener_mensaje(db, mensaje.id, usuario)

    except HTTPException:
        db.rollback()
        raise

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible responder el mensaje.",
        )


# ELIMINAR MENSAJE (SOLO ADMINISTRADOR)
def eliminar_mensaje(
    db: Session,
    mensaje_id: int,
    usuario: Usuario,
):
    verificar_administrador(usuario)

    try:
        mensaje = db.query(MensajeContacto).filter(
            MensajeContacto.id == mensaje_id
        ).first()

        if not mensaje:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Mensaje no encontrado.",
            )

        db.delete(mensaje)
        db.commit()

        return {"mensaje": "Mensaje eliminado correctamente."}

    except HTTPException:
        db.rollback()
        raise

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible eliminar el mensaje.",
        )


# ELIMINAR RESPUESTA (SOLO ADMINISTRADOR)
def eliminar_respuesta(
    db: Session,
    mensaje_id: int,
    respuesta_id: int,
    usuario: Usuario,
):
    verificar_administrador(usuario)

    try:
        mensaje = db.query(MensajeContacto).filter(
            MensajeContacto.id == mensaje_id
        ).first()

        if not mensaje:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Mensaje no encontrado.",
            )

        respuesta = db.query(RespuestaMensaje).filter(
            RespuestaMensaje.id == respuesta_id,
            RespuestaMensaje.mensaje_id == mensaje_id,
        ).first()

        if not respuesta:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Respuesta no encontrada.",
            )

        db.delete(respuesta)
        db.flush()

        respuestas_restantes = db.query(RespuestaMensaje).filter(
            RespuestaMensaje.mensaje_id == mensaje_id
        ).count()

        if respuestas_restantes == 0:
            mensaje.estado = "pendiente"

        db.commit()

        return obtener_mensaje(db, mensaje_id, usuario)

    except HTTPException:
        db.rollback()
        raise

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible eliminar la respuesta.",
        )
