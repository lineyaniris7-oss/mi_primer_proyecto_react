
from fastapi import HTTPException, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.modelos import Evento, ImagenEvento, Usuario
from app.schemas.evento import EventoCreate, EventoActualizar


def _exigir_administrador(usuario: Usuario):
    rol = (
        usuario.rol.nombre.casefold()
        if usuario.rol and usuario.rol.nombre
        else ""
    )

    if rol != "administrador":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo el administrador puede realizar esta acción.",
        )


def listar_eventos(
    db: Session,
    solo_aprobados: bool = True,
):
    consulta = db.query(Evento).filter(
        Evento.activo.is_(True)
    )

    if solo_aprobados:
        consulta = consulta.filter(
            Evento.aprobado.is_(True)
        )

    return (
        consulta
        .order_by(Evento.fecha.asc())
        .all()
    )


def listar_eventos_pendientes(db: Session):
    return (
        db.query(Evento)
        .filter(
            Evento.activo.is_(True),
            Evento.aprobado.is_(False),
        )
        .order_by(Evento.fecha.asc())
        .all()
    )


def obtener_evento(
    db: Session,
    evento_id: int,
    solo_aprobados: bool = True,
):
    consulta = db.query(Evento).filter(
        Evento.id == evento_id,
        Evento.activo.is_(True),
    )

    if solo_aprobados:
        consulta = consulta.filter(
            Evento.aprobado.is_(True)
        )

    evento = consulta.first()

    if not evento:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evento no encontrado.",
        )

    return evento


def crear_evento(
    db: Session,
    datos: EventoCreate,
    usuario: Usuario,
):
    rol = (
        usuario.rol.nombre.casefold()
        if usuario.rol and usuario.rol.nombre
        else ""
    )

    if rol not in {"administrador", "empleado"}:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes autorización para crear eventos.",
        )

    datos_evento = datos.model_dump(exclude={"imagenes"})

    evento = Evento(
        **datos_evento,
        creador_id=usuario.id,
        aprobado=(rol == "administrador"),
    )

    evento.imagenes = [
        ImagenEvento(url=url)
        for url in datos.imagenes
    ]

    try:
        db.add(evento)
        db.commit()
        db.refresh(evento)

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible crear el evento.",
        )

    return evento


def aprobar_evento(
    db: Session,
    evento_id: int,
    usuario: Usuario,
):
    _exigir_administrador(usuario)

    evento = (
        db.query(Evento)
        .filter(
            Evento.id == evento_id,
            Evento.activo.is_(True),
        )
        .first()
    )

    if not evento:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evento no encontrado.",
        )

    if evento.aprobado:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Este evento ya se encuentra aprobado.",
        )

    evento.aprobado = True

    try:
        db.commit()
        db.refresh(evento)

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible aprobar el evento.",
        )

    return evento


def actualizar_evento(
    db: Session,
    evento_id: int,
    datos: EventoActualizar,
    usuario: Usuario,
):
    _exigir_administrador(usuario)

    evento = obtener_evento(
        db,
        evento_id,
        solo_aprobados=False,
    )

    cambios = datos.model_dump(exclude_unset=True)

    if not cambios:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Debes enviar al menos un campo para actualizar.",
        )

    imagenes = cambios.pop("imagenes", None)

    campos_obligatorios = {
        "nombre",
        "descripcion",
        "fecha",
        "precio",
        "activo",
    }

    for campo, valor in cambios.items():
        if campo in campos_obligatorios and valor is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"El campo {campo} no puede ser nulo.",
            )

        setattr(evento, campo, valor)

    if "imagenes" in datos.model_fields_set:
        evento.imagenes = [
            ImagenEvento(url=url)
            for url in (imagenes or [])
        ]

    try:
        db.commit()
        db.refresh(evento)

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible actualizar el evento.",
        )

    return evento


def eliminar_evento(
    db: Session,
    evento_id: int,
    usuario: Usuario,
):
    _exigir_administrador(usuario)

    evento = obtener_evento(
        db,
        evento_id,
        solo_aprobados=False,
    )

    # Desactivación lógica: conserva el evento y sus reservas.
    evento.activo = False

    try:
        db.commit()

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible desactivar el evento.",
        )

    return {
        "mensaje": "Evento desactivado correctamente."
    }
