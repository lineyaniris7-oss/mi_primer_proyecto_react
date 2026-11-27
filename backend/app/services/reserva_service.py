
from datetime import date

from fastapi import HTTPException, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.modelos import Reserva, Servicio, Usuario
from app.schemas.reserva import ReservaCreate, ReservaActualizar


def crear_reserva(
    db: Session,
    datos: ReservaCreate,
    usuario: Usuario,
):
    if not usuario.cliente or not usuario.cliente.activo:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes un perfil de cliente activo.",
        )

    if datos.fecha_reserva < date.today():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La fecha de reserva no puede estar en el pasado.",
        )

    try:
        # Bloquear el servicio mientras se comprueban y descuentan los cupos.
        servicio = (
            db.query(Servicio)
            .filter(
                Servicio.id == datos.servicio_id,
                Servicio.activo.is_(True),
            )
            .with_for_update()
            .first()
        )

        if not servicio:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="El servicio no existe o está inactivo.",
            )

        if datos.personas > servicio.cupos:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No hay suficientes cupos disponibles.",
            )

        reserva = Reserva(
            cliente_id=usuario.cliente.id,
            servicio_id=datos.servicio_id,
            fecha_reserva=datos.fecha_reserva,
            personas=datos.personas,
            estado="pendiente",
        )

        servicio.cupos -= datos.personas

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
            detail="No fue posible crear la reserva.",
        )


def listar_reservas(db: Session, usuario: Usuario):
    consulta = db.query(Reserva)

    if usuario.rol.nombre == "Cliente":
        if not usuario.cliente or not usuario.cliente.activo:
            return []

        consulta = consulta.filter(
            Reserva.cliente_id == usuario.cliente.id
        )

    return consulta.order_by(Reserva.id.desc()).all()


def obtener_reserva(
    db: Session,
    reserva_id: int,
    usuario: Usuario,
):
    consulta = db.query(Reserva).filter(
        Reserva.id == reserva_id
    )

    if usuario.rol.nombre == "Cliente":
        if not usuario.cliente or not usuario.cliente.activo:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tienes un perfil de cliente activo.",
            )

        consulta = consulta.filter(
            Reserva.cliente_id == usuario.cliente.id
        )

    reserva = consulta.first()

    if not reserva:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Reserva no encontrada.",
        )

    return reserva


def cancelar_reserva(
    db: Session,
    reserva_id: int,
    usuario: Usuario,
):
    try:
        # Bloquear la reserva para evitar cancelaciones simultáneas.
        reserva = (
            db.query(Reserva)
            .filter(Reserva.id == reserva_id)
            .with_for_update()
            .first()
        )

        if not reserva:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Reserva no encontrada.",
            )

        # Verificar que el cliente sea propietario.
        if usuario.rol.nombre == "Cliente":
            if (
                not usuario.cliente
                or not usuario.cliente.activo
                or reserva.cliente_id != usuario.cliente.id
            ):
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Reserva no encontrada.",
                )

        if reserva.estado == "cancelada":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Esta reserva ya está cancelada.",
            )

        servicio = (
            db.query(Servicio)
            .filter(Servicio.id == reserva.servicio_id)
            .with_for_update()
            .first()
        )

        if not servicio:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No se encontró el servicio asociado.",
            )

        servicio.cupos += reserva.personas
        reserva.estado = "cancelada"

        db.commit()
        db.refresh(reserva)

        return {
            "mensaje": "Reserva cancelada correctamente.",
            "cupos_disponibles": servicio.cupos,
        }

    except HTTPException:
        db.rollback()
        raise

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible cancelar la reserva.",
        )


def actualizar_reserva(
    db: Session,
    reserva_id: int,
    datos: ReservaActualizar,
    usuario: Usuario,
):
    try:
        # Bloquear la reserva durante la actualización.
        reserva = (
            db.query(Reserva)
            .filter(Reserva.id == reserva_id)
            .with_for_update()
            .first()
        )

        if not reserva:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Reserva no encontrada.",
            )

        # Verificar propiedad para clientes.
        if usuario.rol.nombre == "Cliente":
            if (
                not usuario.cliente
                or not usuario.cliente.activo
                or reserva.cliente_id != usuario.cliente.id
            ):
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Reserva no encontrada.",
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

        # Validar el estado antes de modificar los cupos.
        if "estado" in cambios:
            if cambios["estado"] not in ["pendiente", "confirmada"]:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="El estado debe ser pendiente o confirmada.",
                )

        if (
            "fecha_reserva" in cambios
            and cambios["fecha_reserva"] < date.today()
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="La fecha de reserva no puede estar en el pasado.",
            )

        servicio = (
            db.query(Servicio)
            .filter(Servicio.id == reserva.servicio_id)
            .with_for_update()
            .first()
        )

        if not servicio or not servicio.activo:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="El servicio no existe o está inactivo.",
            )

        nuevas_personas = cambios.get(
            "personas",
            reserva.personas,
        )

        diferencia = nuevas_personas - reserva.personas

        if diferencia > servicio.cupos:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No hay suficientes cupos disponibles.",
            )

        servicio.cupos -= diferencia

        if "fecha_reserva" in cambios:
            reserva.fecha_reserva = cambios["fecha_reserva"]

        if "personas" in cambios:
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
            detail="No fue posible actualizar la reserva.",
        )
