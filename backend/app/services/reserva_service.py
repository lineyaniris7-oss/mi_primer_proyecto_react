
from datetime import date

from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, joinedload

from app.models.modelos import (
    ConfiguracionFlota,
    Reserva,
    Servicio,
    Usuario,
)
from app.schemas.reserva import ReservaCreate, ReservaActualizar


ESTADOS_ACTIVOS = ["pendiente", "confirmada"]


def es_cliente(usuario: Usuario):
    rol = (
        usuario.rol.nombre.casefold()
        if usuario and usuario.rol
        else ""
    )
    return rol == "cliente"


def obtener_flota_bloqueada(db: Session):
    configuracion = (
        db.query(ConfiguracionFlota)
        .with_for_update()
        .first()
    )

    if not configuracion:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="La empresa todavía no ha configurado su flota.",
        )

    return configuracion


def calcular_capacidad_diaria(configuracion: ConfiguracionFlota):
    buses_operativos = min(
        configuracion.buses_diarios,
        configuracion.guias_diarios,
    )
    return buses_operativos * configuracion.capacidad_bus


def contar_personas_reservadas(
    db: Session,
    fecha_reserva: date,
    excluir_reserva_id: int | None = None,
):
    consulta = db.query(
        func.coalesce(func.sum(Reserva.personas), 0)
    ).filter(
        Reserva.fecha_reserva == fecha_reserva,
        Reserva.estado.in_(ESTADOS_ACTIVOS),
    )

    if excluir_reserva_id is not None:
        consulta = consulta.filter(
            Reserva.id != excluir_reserva_id
        )

    return consulta.scalar() or 0


# CONSULTAR DISPONIBILIDAD POR FECHA
def consultar_disponibilidad(db: Session, fecha_reserva: date):
    if fecha_reserva < date.today():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La fecha no puede estar en el pasado.",
        )

    configuracion = db.query(ConfiguracionFlota).first()

    if not configuracion:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="La empresa todavía no ha configurado su flota.",
        )

    buses_operativos = min(
        configuracion.buses_diarios,
        configuracion.guias_diarios,
    )

    capacidad = calcular_capacidad_diaria(configuracion)
    ocupados = contar_personas_reservadas(db, fecha_reserva)
    disponibles = max(capacidad - ocupados, 0)

    return {
        "fecha": fecha_reserva,
        "buses_operativos": buses_operativos,
        "capacidad_total": capacidad,
        "personas_reservadas": ocupados,
        "cupos_disponibles": disponibles,
    }


# CREAR RESERVA
def crear_reserva(db: Session, datos: ReservaCreate, usuario: Usuario):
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
        configuracion = obtener_flota_bloqueada(db)

        servicio = (
            db.query(Servicio)
            .filter(
                Servicio.id == datos.servicio_id,
                Servicio.activo.is_(True),
            )
            .first()
        )

        if not servicio:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="El servicio no existe o está inactivo.",
            )

        capacidad = calcular_capacidad_diaria(configuracion)
        ocupados = contar_personas_reservadas(
            db, datos.fecha_reserva
        )
        disponibles = capacidad - ocupados

        if datos.personas > disponibles:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "No hay suficientes cupos para esta fecha. "
                    f"Disponibles: {max(disponibles, 0)} personas."
                ),
            )

        reserva = Reserva(
            cliente_id=usuario.cliente.id,
            servicio_id=datos.servicio_id,
            fecha_reserva=datos.fecha_reserva,
            personas=datos.personas,
            estado="pendiente",
        )

        db.add(reserva)
        db.commit()
        db.refresh(reserva)

        return obtener_reserva(
            db,
            reserva.id,
            usuario,
        )

    except HTTPException:
        db.rollback()
        raise
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible crear la reserva.",
        )


# CONSULTA BASE CON RELACIONES
def consulta_reservas_con_relaciones(db: Session):
    return db.query(Reserva).options(
        joinedload(Reserva.cliente),
        joinedload(Reserva.servicio),
    )


# LISTAR RESERVAS
def listar_reservas(db: Session, usuario: Usuario):
    consulta = consulta_reservas_con_relaciones(db)

    if es_cliente(usuario):
        if not usuario.cliente or not usuario.cliente.activo:
            return []

        consulta = consulta.filter(
            Reserva.cliente_id == usuario.cliente.id
        )

    return consulta.order_by(Reserva.id.desc()).all()


# OBTENER UNA RESERVA
def obtener_reserva(db: Session, reserva_id: int, usuario: Usuario):
    consulta = consulta_reservas_con_relaciones(db).filter(
        Reserva.id == reserva_id
    )

    if es_cliente(usuario):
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


# CANCELAR RESERVA
def cancelar_reserva(db: Session, reserva_id: int, usuario: Usuario):
    try:
        configuracion = obtener_flota_bloqueada(db)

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

        if es_cliente(usuario):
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

        reserva.estado = "cancelada"
        db.flush()

        capacidad = calcular_capacidad_diaria(configuracion)
        ocupados = contar_personas_reservadas(
            db, reserva.fecha_reserva
        )
        disponibles = capacidad - ocupados

        db.commit()
        db.refresh(reserva)

        return {
            "mensaje": "Reserva cancelada correctamente.",
            "cupos_disponibles": max(disponibles, 0),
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


# ACTUALIZAR RESERVA
def actualizar_reserva(
    db: Session,
    reserva_id: int,
    datos: ReservaActualizar,
    usuario: Usuario,
):
    try:
        configuracion = obtener_flota_bloqueada(db)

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

        if es_cliente(usuario):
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

        # Un cliente no puede confirmar ni cambiar el estado
        # de una reserva por su cuenta.
        if es_cliente(usuario) and "estado" in cambios:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Solo el personal autorizado puede cambiar el estado de una reserva.",
            )

        nueva_fecha = cambios.get(
            "fecha_reserva", reserva.fecha_reserva
        )
        nuevas_personas = cambios.get(
            "personas", reserva.personas
        )

        if nueva_fecha is None or nuevas_personas is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="La fecha y la cantidad de personas son obligatorias.",
            )

        if nueva_fecha < date.today():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="La fecha de reserva no puede estar en el pasado.",
            )

        servicio = (
            db.query(Servicio)
            .filter(Servicio.id == reserva.servicio_id)
            .first()
        )

        if not servicio or not servicio.activo:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="El servicio no existe o está inactivo.",
            )

        capacidad = calcular_capacidad_diaria(configuracion)

        ocupados = contar_personas_reservadas(
            db,
            nueva_fecha,
            excluir_reserva_id=reserva.id,
        )

        disponibles = capacidad - ocupados

        if nuevas_personas > disponibles:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "No hay suficientes cupos para esta fecha. "
                    f"Disponibles: {max(disponibles, 0)} personas."
                ),
            )

        reserva.fecha_reserva = nueva_fecha
        reserva.personas = nuevas_personas

        if "estado" in cambios:
            reserva.estado = cambios["estado"]

        db.commit()
        db.refresh(reserva)

        return obtener_reserva(
            db,
            reserva.id,
            usuario,
        )

    except HTTPException:
        db.rollback()
        raise
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible actualizar la reserva.",
        )
