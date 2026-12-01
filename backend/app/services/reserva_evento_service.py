
from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, joinedload

from app.models.modelos import (
    Evento,
    ReservaEvento,
    Usuario,
)
from app.schemas.reserva_evento import (
    ReservaEventoCreate,
    ReservaEventoActualizar,
)


ESTADOS_ACTIVOS = ["pendiente", "confirmada"]
CAPACIDAD_EVENTO = 30


# VERIFICAR SI EL USUARIO ES CLIENTE
def es_cliente(usuario: Usuario) -> bool:
    return (
        usuario.rol is not None
        and usuario.rol.nombre.casefold() == "cliente"
    )


# OBTENER EVENTO BLOQUEADO
def obtener_evento_bloqueado(db: Session, evento_id: int):
    evento = (
        db.query(Evento)
        .filter(
            Evento.id == evento_id,
            Evento.activo.is_(True),
            Evento.aprobado.is_(True),
        )
        .with_for_update()
        .first()
    )

    if not evento:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El evento no existe, está inactivo o no ha sido aprobado.",
        )

    return evento


# CONTAR PERSONAS RESERVADAS
def contar_personas_reservadas(
    db: Session,
    evento_id: int,
    excluir_reserva_id: int | None = None,
):
    consulta = db.query(
        func.coalesce(func.sum(ReservaEvento.personas), 0)
    ).filter(
        ReservaEvento.evento_id == evento_id,
        ReservaEvento.estado.in_(ESTADOS_ACTIVOS),
    )

    if excluir_reserva_id is not None:
        consulta = consulta.filter(
            ReservaEvento.id != excluir_reserva_id
        )

    return consulta.scalar() or 0


# CONSULTAR DISPONIBILIDAD
def consultar_disponibilidad_evento(
    db: Session,
    evento_id: int,
):
    evento = (
        db.query(Evento)
        .filter(
            Evento.id == evento_id,
            Evento.activo.is_(True),
            Evento.aprobado.is_(True),
        )
        .first()
    )

    if not evento:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evento no encontrado.",
        )

    ocupados = contar_personas_reservadas(db, evento_id)
    disponibles = max(CAPACIDAD_EVENTO - ocupados, 0)

    return {
        "evento_id": evento.id,
        "fecha": evento.fecha,
        "capacidad_total": CAPACIDAD_EVENTO,
        "personas_reservadas": ocupados,
        "cupos_disponibles": disponibles,
        "agotado": disponibles == 0,
    }


# CREAR RESERVA DE EVENTO
def crear_reserva_evento(
    db: Session,
    datos: ReservaEventoCreate,
    usuario: Usuario,
):
    if (
        not es_cliente(usuario)
        or not usuario.cliente
        or not usuario.cliente.activo
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes un perfil de cliente activo.",
        )

    try:
        evento = obtener_evento_bloqueado(
            db,
            datos.evento_id,
        )

        ocupados = contar_personas_reservadas(
            db,
            evento.id,
        )

        disponibles = CAPACIDAD_EVENTO - ocupados

        if datos.personas > disponibles:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "No hay suficientes cupos para este evento. "
                    f"Disponibles: {max(disponibles, 0)} personas."
                ),
            )

        reserva = ReservaEvento(
            cliente_id=usuario.cliente.id,
            evento_id=evento.id,
            personas=datos.personas,
            estado="pendiente",
        )

        db.add(reserva)
        db.commit()
        db.refresh(reserva)

        return reserva

    except HTTPException:
        db.rollback()
        raise

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible crear la reserva del evento.",
        )


# LISTAR RESERVAS DE EVENTOS
def listar_reservas_eventos(
    db: Session,
    usuario: Usuario,
):
    consulta = (
        db.query(ReservaEvento)
        .options(
            joinedload(ReservaEvento.cliente),
            joinedload(ReservaEvento.evento),
        )
    )

    if es_cliente(usuario):
        if not usuario.cliente or not usuario.cliente.activo:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tienes un perfil de cliente activo.",
            )

        consulta = consulta.filter(
            ReservaEvento.cliente_id == usuario.cliente.id
        )

    return consulta.order_by(
        ReservaEvento.id.desc()
    ).all()


# OBTENER UNA RESERVA DE EVENTO
def obtener_reserva_evento(
    db: Session,
    reserva_id: int,
    usuario: Usuario,
):
    consulta = (
        db.query(ReservaEvento)
        .options(
            joinedload(ReservaEvento.cliente),
            joinedload(ReservaEvento.evento),
        )
        .filter(ReservaEvento.id == reserva_id)
    )

    if es_cliente(usuario):
        if not usuario.cliente or not usuario.cliente.activo:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tienes un perfil de cliente activo.",
            )

        consulta = consulta.filter(
            ReservaEvento.cliente_id == usuario.cliente.id
        )

    reserva = consulta.first()

    if not reserva:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Reserva de evento no encontrada.",
        )

    return reserva


# CANCELAR RESERVA DE EVENTO
def cancelar_reserva_evento(
    db: Session,
    reserva_id: int,
    usuario: Usuario,
):
    try:
        reserva_inicial = db.query(ReservaEvento).filter(
            ReservaEvento.id == reserva_id
        ).first()

        if not reserva_inicial:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Reserva de evento no encontrada.",
            )

        # Bloquear primero el evento para evitar sobrecupos.
        evento = (
            db.query(Evento)
            .filter(Evento.id == reserva_inicial.evento_id)
            .with_for_update()
            .first()
        )

        if not evento:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Evento no encontrado.",
            )

        reserva = (
            db.query(ReservaEvento)
            .filter(ReservaEvento.id == reserva_id)
            .with_for_update()
            .first()
        )

        # El cliente solo puede cancelar sus propias reservas.
        if es_cliente(usuario):
            if (
                not usuario.cliente
                or not usuario.cliente.activo
                or reserva.cliente_id != usuario.cliente.id
            ):
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Reserva de evento no encontrada.",
                )

        if reserva.estado == "cancelada":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Esta reserva ya está cancelada.",
            )

        reserva.estado = "cancelada"
        db.flush()

        ocupados = contar_personas_reservadas(
            db,
            evento.id,
        )

        disponibles = CAPACIDAD_EVENTO - ocupados

        db.commit()
        db.refresh(reserva)

        return {
            "mensaje": "Reserva de evento cancelada correctamente.",
            "cupos_disponibles": max(disponibles, 0),
        }

    except HTTPException:
        db.rollback()
        raise

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible cancelar la reserva del evento.",
        )


# ACTUALIZAR RESERVA DE EVENTO
def actualizar_reserva_evento(
    db: Session,
    reserva_id: int,
    datos: ReservaEventoActualizar,
    usuario: Usuario,
):
    try:
        reserva_inicial = db.query(ReservaEvento).filter(
            ReservaEvento.id == reserva_id
        ).first()

        if not reserva_inicial:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Reserva de evento no encontrada.",
            )

        # Bloquear el evento antes de modificar sus reservas.
        evento = (
            db.query(Evento)
            .filter(Evento.id == reserva_inicial.evento_id)
            .with_for_update()
            .first()
        )

        if not evento:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Evento no encontrado.",
            )

        reserva = (
            db.query(ReservaEvento)
            .filter(ReservaEvento.id == reserva_id)
            .with_for_update()
            .first()
        )

        # El cliente solo puede modificar sus propias reservas.
        if es_cliente(usuario):
            if (
                not usuario.cliente
                or not usuario.cliente.activo
                or reserva.cliente_id != usuario.cliente.id
            ):
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Reserva de evento no encontrada.",
                )

        if reserva.estado == "cancelada":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No se puede actualizar una reserva cancelada.",
            )

        cambios = datos.model_dump(exclude_unset=True)

        if not cambios:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Debes enviar al menos un campo para actualizar.",
            )

        # El cliente solo puede modificar la cantidad de personas.
        if es_cliente(usuario) and "estado" in cambios:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No puedes modificar el estado de tu reserva.",
            )

        nuevas_personas = cambios.get(
            "personas",
            reserva.personas,
        )

        if nuevas_personas is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="La cantidad de personas es obligatoria.",
            )

        ocupados = contar_personas_reservadas(
            db,
            evento.id,
            excluir_reserva_id=reserva.id,
        )

        disponibles = CAPACIDAD_EVENTO - ocupados

        if nuevas_personas > disponibles:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "No hay suficientes cupos para modificar la reserva. "
                    f"Disponibles: {max(disponibles, 0)} personas."
                ),
            )

        reserva.personas = nuevas_personas

        if "estado" in cambios:
            reserva.estado = cambios["estado"]

        db.commit()
        db.refresh(reserva)

        return reserva

    except HTTPException:
        db.rollback()
        raise

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible actualizar la reserva del evento.",
        )
