
import os
import random
from datetime import date, datetime, timedelta
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.modelos import (
    Cliente,
    ConfiguracionFlota,
    DetallePedido,
    Evento,
    Pago,
    Pedido,
    Reserva,
    ReservaEvento,
    Servicio,
)


# ==========================================
# CONFIGURACIÓN
# ==========================================

ESTADOS_RESERVA_ACTIVOS = ["pendiente", "confirmada"]

METODOS_PAGO_PERMITIDOS = {
    "tarjeta",
    "nequi",
    "pse",
    "daviplata",
}

BANCOS_PSE_PERMITIDOS = {
    "bancolombia",
    "davivienda",
    "banco_de_bogota",
    "bbva",
    "banco_de_occidente",
    "banco_popular",
    "av_villas",
    "banco_caja_social",
    "scotiabank_colpatria",
    "itau",
    "banco_agrario",
    "banco_falabella",
    "banco_pichincha",
    "gnb_sudameris",
    "bancoomeva",
    "otro",
}

RESULTADOS_PERMITIDOS = {
    "aprobado",
    "rechazado",
}

TIEMPO_MINIMO_PROCESAMIENTO = 3
TIEMPO_MAXIMO_PROCESAMIENTO = 8


# ==========================================
# OBTENER CLIENTE
# ==========================================

def _obtener_cliente(db: Session, usuario_id: int) -> Cliente:
    cliente = (
        db.query(Cliente)
        .filter(Cliente.usuario_id == usuario_id)
        .first()
    )

    if not cliente:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="El usuario no tiene un perfil de cliente.",
        )

    return cliente


# ==========================================
# VALIDAR DISPONIBILIDAD DEL PROCESADOR
# ==========================================

def _verificar_procesador_habilitado():
    habilitada = (
        os.getenv("AZYRA_PAY_SIMULATION_ENABLED", "false")
        .strip()
        .lower()
    )

    if habilitada != "true":
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="El servicio de pagos no está disponible.",
        )


# ==========================================
# GENERAR RESULTADO INTERNO
# ==========================================

def _generar_resultado_interno() -> str:
    """
    Genera un resultado individual para cada pago.

    El cliente no puede seleccionar ni enviar este resultado.
    La distribución es exclusivamente para el funcionamiento
    académico interno de Azyra Pay.
    """

    _verificar_procesador_habilitado()

    resultado = random.choices(
        population=["aprobado", "rechazado"],
        weights=[90, 10],
        k=1,
    )[0]

    if resultado not in RESULTADOS_PERMITIDOS:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No fue posible iniciar el procesamiento del pago.",
        )

    return resultado


# ==========================================
# VALIDAR MÉTODO Y BANCO
# ==========================================

def _validar_metodo_pago(
    metodo_pago: str,
    banco: str | None = None,
) -> str:
    metodo = (metodo_pago or "").strip().lower()

    if metodo not in METODOS_PAGO_PERMITIDOS:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="El método de pago seleccionado no es válido.",
        )

    banco_normalizado = (
        banco.strip().lower()
        if isinstance(banco, str)
        else None
    )

    if metodo == "pse":
        if not banco_normalizado:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Debes seleccionar un banco para pagar por PSE.",
            )

        if banco_normalizado not in BANCOS_PSE_PERMITIDOS:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="El banco seleccionado no está disponible.",
            )

        metodo_registrado = f"pse_{banco_normalizado}"

    else:
        if banco_normalizado is not None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="La selección de banco solamente aplica para PSE.",
            )

        metodo_registrado = metodo

    if len(metodo_registrado) > 30:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="La identificación del método de pago es demasiado larga.",
        )

    return metodo_registrado


# ==========================================
# CONTAR RESERVAS EXISTENTES
# ==========================================

def _contar_personas_servicio(
    db: Session,
    fecha_reserva: date,
) -> int:
    total = (
        db.query(func.coalesce(func.sum(Reserva.personas), 0))
        .filter(
            Reserva.fecha_reserva == fecha_reserva,
            Reserva.estado.in_(ESTADOS_RESERVA_ACTIVOS),
        )
        .scalar()
    )

    return int(total or 0)


def _contar_personas_evento(
    db: Session,
    evento_id: int,
) -> int:
    total = (
        db.query(func.coalesce(func.sum(ReservaEvento.personas), 0))
        .filter(
            ReservaEvento.evento_id == evento_id,
            ReservaEvento.estado.in_(ESTADOS_RESERVA_ACTIVOS),
        )
        .scalar()
    )

    return int(total or 0)


# ==========================================
# RESPUESTA DEL PAGO
# ==========================================

def _respuesta_pago(
    pedido: Pedido,
    pago: Pago,
    mensaje: str,
) -> dict:
    return {
        "pedido_id": pedido.id,
        "pago_id": pago.id,
        "estado_pedido": pedido.estado,
        "estado_pago": pago.estado,
        "total": pedido.total,
        "metodo_pago": pago.metodo,
        "mensaje": mensaje,
    }


# ==========================================
# INICIAR PAGO AZYRA PAY
# ==========================================

def procesar_pago_azyra(
    db: Session,
    usuario,
    pedido_id: int,
    metodo_pago: str,
    banco: str | None = None,
):
    """
    Registra el inicio del pago.

    No aprueba ni rechaza el pago inmediatamente.
    Asigna un resultado interno y programa su procesamiento
    para unos segundos después.

    El cliente nunca envía el resultado del pago.
    No se reciben ni almacenan tarjetas, CVV o credenciales.
    """

    metodo = _validar_metodo_pago(
        metodo_pago,
        banco,
    )

    resultado = _generar_resultado_interno()

    try:
        cliente = _obtener_cliente(db, usuario.id)

        pedido = (
            db.query(Pedido)
            .filter(
                Pedido.id == pedido_id,
                Pedido.cliente_id == cliente.id,
            )
            .with_for_update()
            .first()
        )

        if not pedido:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No se encontró el pedido.",
            )

        pago = (
            db.query(Pago)
            .filter(Pago.pedido_id == pedido.id)
            .order_by(Pago.id.desc())
            .with_for_update()
            .first()
        )

        if not pago:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="El pedido no tiene un registro de pago.",
            )

        if pedido.estado == "pagado" and pago.estado == "aprobado":
            return _respuesta_pago(
                pedido,
                pago,
                "Este pedido ya tiene un pago aprobado.",
            )

        if pedido.estado in ("pagado", "pago_fallido"):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="El pedido ya tiene un resultado de pago definitivo.",
            )

        if pedido.estado != "pendiente_pago":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="El pedido no está pendiente de pago.",
            )

        if pago.estado != "pendiente":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="El pago ya fue procesado o no está pendiente.",
            )

        # Si el pago ya fue programado, no generar otro resultado.
        if pago.resultado_interno and pago.resolver_en:
            return _respuesta_pago(
                pedido,
                pago,
                "Tu pago está siendo procesado. "
                "Espera la confirmación.",
            )

        detalles = (
            db.query(DetallePedido)
            .filter(DetallePedido.pedido_id == pedido.id)
            .order_by(DetallePedido.id.asc())
            .all()
        )

        if not detalles:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El pedido no contiene experiencias.",
            )

        if Decimal(pedido.total) != Decimal(pago.monto):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="El monto del pago no coincide con el total del pedido.",
            )

        if pago.moneda != "COP":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="La moneda del pago no es válida para Azyra Pay.",
            )

        # Registrar el método seleccionado.
        pago.metodo = metodo

        # Guardar el resultado individual en la base de datos.
        pago.resultado_interno = resultado

        # Programar la resolución entre 3 y 8 segundos.
        segundos_espera = random.randint(
            TIEMPO_MINIMO_PROCESAMIENTO,
            TIEMPO_MAXIMO_PROCESAMIENTO,
        )

        pago.resolver_en = datetime.now() + timedelta(
            seconds=segundos_espera
        )

        pago.intentos_procesamiento = 0
        pago.procesado_en = None

        # El pago y el pedido permanecen pendientes.
        db.commit()

        return _respuesta_pago(
            pedido,
            pago,
            "Tu pago está siendo procesado. "
            "Espera la confirmación.",
        )

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Ocurrió un error al iniciar el pago.",
        )


# ==========================================
# VALIDAR Y CREAR RESERVAS
# ==========================================

def _crear_reservas_confirmadas(
    db: Session,
    pedido: Pedido,
    cliente: Cliente,
    detalles: list[DetallePedido],
):
    """
    Valida nuevamente la disponibilidad y crea todas las reservas.

    Esta función no hace commit. La aprobación del pago,
    el pedido y las reservas se guardan en una sola transacción.
    """

    configuracion = (
        db.query(ConfiguracionFlota)
        .with_for_update()
        .first()
    )

    if not configuracion:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No existe una configuración de flota disponible.",
        )

    capacidad_diaria = (
        min(
            configuracion.buses_diarios,
            configuracion.guias_diarios,
        )
        * configuracion.capacidad_bus
    )

    servicios_ids = sorted({
        detalle.servicio_id
        for detalle in detalles
        if detalle.tipo_experiencia == "servicio"
        and detalle.servicio_id is not None
    })

    eventos_ids = sorted({
        detalle.evento_id
        for detalle in detalles
        if detalle.tipo_experiencia == "evento"
        and detalle.evento_id is not None
    })

    servicios = {}

    if servicios_ids:
        registros_servicios = (
            db.query(Servicio)
            .filter(Servicio.id.in_(servicios_ids))
            .order_by(Servicio.id.asc())
            .with_for_update()
            .all()
        )

        servicios = {
            servicio.id: servicio
            for servicio in registros_servicios
        }

    eventos = {}

    if eventos_ids:
        registros_eventos = (
            db.query(Evento)
            .filter(Evento.id.in_(eventos_ids))
            .order_by(Evento.id.asc())
            .with_for_update()
            .all()
        )

        eventos = {
            evento.id: evento
            for evento in registros_eventos
        }

    personas_por_fecha = {}
    personas_por_evento = {}

    # ==========================================
    # VALIDAR EXPERIENCIAS
    # ==========================================

    for detalle in detalles:

        if detalle.reserva_id or detalle.reserva_evento_id:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    "El pedido contiene una experiencia "
                    "que ya tiene una reserva vinculada."
                ),
            )

        if detalle.fecha_experiencia < date.today():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Una de las experiencias tiene una fecha vencida.",
            )

        if detalle.tipo_experiencia == "servicio":

            servicio = servicios.get(detalle.servicio_id)

            if not servicio or not servicio.activo:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Uno de los servicios ya no está disponible.",
                )

            personas_por_fecha[detalle.fecha_experiencia] = (
                personas_por_fecha.get(
                    detalle.fecha_experiencia,
                    0,
                )
                + detalle.personas
            )

        elif detalle.tipo_experiencia == "evento":

            evento = eventos.get(detalle.evento_id)

            if not evento or not evento.activo or not evento.aprobado:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Uno de los eventos ya no está disponible.",
                )

            if evento.fecha != detalle.fecha_experiencia:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="La fecha de uno de los eventos cambió.",
                )

            personas_por_evento[detalle.evento_id] = (
                personas_por_evento.get(
                    detalle.evento_id,
                    0,
                )
                + detalle.personas
            )

        else:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="El pedido contiene un tipo de experiencia no válido.",
            )

    # ==========================================
    # VALIDAR CUPOS DE SERVICIOS
    # ==========================================

    for fecha_reserva, personas_solicitadas in personas_por_fecha.items():

        ocupados = _contar_personas_servicio(
            db,
            fecha_reserva,
        )

        disponibles = capacidad_diaria - ocupados

        if personas_solicitadas > disponibles:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    f"No hay suficientes cupos para servicios "
                    f"el {fecha_reserva}. "
                    f"Disponibles: {max(disponibles, 0)}."
                ),
            )

    # ==========================================
    # VALIDAR CUPOS DE EVENTOS
    # ==========================================

    for evento_id, personas_solicitadas in personas_por_evento.items():

        evento = eventos[evento_id]

        ocupados = _contar_personas_evento(
            db,
            evento_id,
        )

        disponibles = evento.capacidad - ocupados

        if personas_solicitadas > disponibles:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    f"No hay suficientes cupos para el evento "
                    f"{evento.nombre}. "
                    f"Disponibles: {max(disponibles, 0)}."
                ),
            )

    # ==========================================
    # CREAR RESERVAS CONFIRMADAS
    # ==========================================

    for detalle in detalles:

        if detalle.tipo_experiencia == "servicio":

            reserva = Reserva(
                cliente_id=cliente.id,
                servicio_id=detalle.servicio_id,
                fecha_reserva=detalle.fecha_experiencia,
                personas=detalle.personas,
                estado="confirmada",
            )

            db.add(reserva)
            db.flush()

            detalle.reserva_id = reserva.id

        else:

            reserva_evento = ReservaEvento(
                cliente_id=cliente.id,
                evento_id=detalle.evento_id,
                personas=detalle.personas,
                estado="confirmada",
            )

            db.add(reserva_evento)
            db.flush()

            detalle.reserva_evento_id = reserva_evento.id


# ==========================================
# PROCESAR UN PAGO PROGRAMADO
# ==========================================

def procesar_pago_programado(
    db: Session,
    pago_id: int,
):
    """
    Función destinada exclusivamente al trabajador interno.

    Procesa un pago cuando llega su fecha de resolución.
    No es una ruta para que el cliente elija el resultado.
    """

    try:
        # Consulta inicial para conocer el pedido.
        pago_inicial = (
            db.query(Pago)
            .filter(Pago.id == pago_id)
            .first()
        )

        if not pago_inicial:
            return None

        pedido_id = pago_inicial.pedido_id

        # Mantener el mismo orden de bloqueo que al iniciar
        # el pago: primero pedido y después pago.
        pedido = (
            db.query(Pedido)
            .filter(Pedido.id == pedido_id)
            .with_for_update()
            .first()
        )

        if not pedido:
            return None

        pago = (
            db.query(Pago)
            .filter(Pago.id == pago_id)
            .with_for_update()
            .first()
        )

        if not pago:
            return None

        # No procesar dos veces el mismo pago.
        if pago.procesado_en is not None:
            return _respuesta_pago(
                pedido,
                pago,
                "Este pago ya fue procesado.",
            )

        if pago.estado != "pendiente":
            return _respuesta_pago(
                pedido,
                pago,
                "El pago ya no está pendiente.",
            )

        if pedido.estado != "pendiente_pago":
            return _respuesta_pago(
                pedido,
                pago,
                "El pedido ya no está pendiente de pago.",
            )

        if not pago.resultado_interno or not pago.resolver_en:
            return None

        if pago.resolver_en > datetime.now():
            return None

        if pago.resultado_interno not in RESULTADOS_PERMITIDOS:
            pago.estado = "error"
            pedido.estado = "pago_fallido"
            pago.procesado_en = datetime.now()

            db.commit()

            return _respuesta_pago(
                pedido,
                pago,
                "No fue posible procesar el pago.",
            )

        pago.intentos_procesamiento = (
            pago.intentos_procesamiento or 0
        ) + 1

        # ==========================================
        # RESULTADO RECHAZADO
        # ==========================================

        if pago.resultado_interno == "rechazado":

            pago.estado = "rechazado"
            pedido.estado = "pago_fallido"
            pago.procesado_en = datetime.now()

            db.commit()

            return _respuesta_pago(
                pedido,
                pago,
                "No fue posible completar el pago. "
                "No se generaron reservas.",
            )

        # ==========================================
        # RESULTADO APROBADO
        # ==========================================

        cliente = (
            db.query(Cliente)
            .filter(Cliente.id == pedido.cliente_id)
            .first()
        )

        if not cliente:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="No se encontró el perfil del cliente.",
            )

        detalles = (
            db.query(DetallePedido)
            .filter(DetallePedido.pedido_id == pedido.id)
            .order_by(DetallePedido.id.asc())
            .all()
        )

        if not detalles:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="El pedido no contiene experiencias.",
            )

        if Decimal(pedido.total) != Decimal(pago.monto):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="El monto del pago no coincide con el pedido.",
            )

        if pago.moneda != "COP":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="La moneda del pago no es válida.",
            )

        # Validar cupos y crear todas las reservas.
        _crear_reservas_confirmadas(
            db=db,
            pedido=pedido,
            cliente=cliente,
            detalles=detalles,
        )

        # Aprobar pago y pedido en la misma transacción.
        pago.estado = "aprobado"
        pedido.estado = "pagado"
        pago.procesado_en = datetime.now()

        db.commit()

        return _respuesta_pago(
            pedido,
            pago,
            "Pago aprobado correctamente. "
            "Tus reservas han sido confirmadas.",
        )

    except HTTPException as error:
        # Las validaciones de disponibilidad pueden fallar
        # después de que el cliente inició el pago.
        # En ese caso no se confirma ninguna reserva.
        db.rollback()

        pago = (
            db.query(Pago)
            .filter(Pago.id == pago_id)
            .with_for_update()
            .first()
        )

        if not pago:
            raise

        pedido = (
            db.query(Pedido)
            .filter(Pedido.id == pago.pedido_id)
            .with_for_update()
            .first()
        )

        if not pedido:
            raise

        if pago.procesado_en is not None:
            return _respuesta_pago(
                pedido,
                pago,
                "Este pago ya fue procesado.",
            )

        pago.estado = (
            "error"
            if error.status_code >= 500
            else "rechazado"
        )

        pago.resultado_interno = "rechazado"
        pedido.estado = "pago_fallido"
        pago.procesado_en = datetime.now()

        db.commit()

        return _respuesta_pago(
            pedido,
            pago,
            error.detail,
        )

    except Exception:
        db.rollback()
        raise
