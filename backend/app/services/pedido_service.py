
from datetime import date
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session, selectinload

from app.models.modelos import (
    Usuario,
    Cliente,
    Servicio,
    Evento,
    ConfiguracionFlota,
    Reserva,
    ReservaEvento,
    Pedido,
    Pago,
)


# ==========================================================
# OBTENER PERFIL DEL CLIENTE
# ==========================================================

def obtener_cliente_pedidos(
    db: Session,
    usuario: Usuario,
) -> Cliente:

    rol = (
        usuario.rol.nombre.casefold()
        if usuario and usuario.rol
        else ""
    )

    if rol != "cliente":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Esta operación es exclusiva para clientes.",
        )

    cliente = db.query(Cliente).filter(
        Cliente.usuario_id == usuario.id
    ).first()

    if not cliente:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No se encontró el perfil del cliente.",
        )

    return cliente


# ==========================================================
# CONSULTAR HISTORIAL DE COMPRAS DEL CLIENTE
# ==========================================================

def listar_mis_pedidos(
    db: Session,
    usuario: Usuario,
):

    cliente = obtener_cliente_pedidos(db, usuario)

    return db.query(Pedido).filter(
        Pedido.cliente_id == cliente.id,
        Pedido.estado == "pagado",
    ).options(
        selectinload(Pedido.cliente).selectinload(Cliente.usuario),
        selectinload(Pedido.detalles),
        selectinload(Pedido.pagos),
    ).order_by(
        Pedido.id.desc()
    ).all()


# ==========================================================
# CONSULTAR UNA COMPRA DEL CLIENTE
# ==========================================================

def obtener_mi_pedido(
    db: Session,
    usuario: Usuario,
    pedido_id: int,
):

    cliente = obtener_cliente_pedidos(db, usuario)

    pedido = db.query(Pedido).filter(
        Pedido.id == pedido_id,
        Pedido.cliente_id == cliente.id,
        Pedido.estado == "pagado",
    ).options(
        selectinload(Pedido.cliente).selectinload(Cliente.usuario),
        selectinload(Pedido.detalles),
        selectinload(Pedido.pagos),
    ).first()

    if not pedido:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No se encontró la compra o no tienes acceso a ella.",
        )

    return pedido


# ==========================================================
# CONSULTAR PEDIDOS PARA ADMINISTRACIÓN
# ==========================================================

def listar_pedidos_gestion(
    db: Session,
):

    return db.query(Pedido).options(
        selectinload(Pedido.cliente).selectinload(Cliente.usuario),
        selectinload(Pedido.detalles),
        selectinload(Pedido.pagos),
    ).order_by(
        Pedido.id.desc()
    ).all()


# ==========================================================
# CONSULTAR UN PEDIDO PARA ADMINISTRACIÓN
# ==========================================================

def obtener_pedido_gestion(
    db: Session,
    pedido_id: int,
):

    pedido = db.query(Pedido).filter(
        Pedido.id == pedido_id,
    ).options(
        selectinload(Pedido.cliente).selectinload(Cliente.usuario),
        selectinload(Pedido.detalles),
        selectinload(Pedido.pagos),
    ).first()

    if not pedido:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No se encontró el pedido solicitado.",
        )

    return pedido


# ==========================================================
# VALIDAR DISPONIBILIDAD DE SERVICIOS
# ==========================================================

def validar_disponibilidad_servicios(
    db: Session,
    detalles: list,
):

    detalles_servicios = [
        detalle
        for detalle in detalles
        if detalle.tipo_experiencia == "servicio"
    ]

    if not detalles_servicios:
        return

    configuracion = db.query(
        ConfiguracionFlota
    ).with_for_update().first()

    if not configuracion:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No existe configuración de flota.",
        )

    capacidad = (
        min(
            configuracion.buses_diarios,
            configuracion.guias_diarios,
        )
        * configuracion.capacidad_bus
    )

    personas_por_fecha = {}

    for detalle in detalles_servicios:

        fecha = detalle.fecha_experiencia

        personas_por_fecha[fecha] = (
            personas_por_fecha.get(fecha, 0)
            + detalle.personas
        )

    for fecha, personas_nuevas in personas_por_fecha.items():

        ocupadas = db.query(
            func.coalesce(
                func.sum(Reserva.personas),
                0,
            )
        ).filter(
            Reserva.fecha_reserva == fecha,
            Reserva.estado.in_(["pendiente", "confirmada"]),
        ).scalar()

        disponibles = capacidad - int(ocupadas or 0)

        if personas_nuevas > disponibles:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"No hay suficiente disponibilidad para "
                    f"el {fecha}. Disponibles: "
                    f"{max(disponibles, 0)}."
                ),
            )


# ==========================================================
# VALIDAR DISPONIBILIDAD DE EVENTOS
# ==========================================================

def validar_disponibilidad_eventos(
    db: Session,
    detalles: list,
):

    personas_por_evento = {}

    for detalle in detalles:

        if detalle.tipo_experiencia != "evento":
            continue

        evento_id = detalle.evento_id

        personas_por_evento[evento_id] = (
            personas_por_evento.get(evento_id, 0)
            + detalle.personas
        )

    for evento_id in sorted(personas_por_evento):

        personas_nuevas = personas_por_evento[evento_id]

        evento = db.query(Evento).filter(
            Evento.id == evento_id,
            Evento.activo.is_(True),
            Evento.aprobado.is_(True),
        ).with_for_update().first()

        if not evento:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uno de los eventos ya no está disponible.",
            )

        ocupadas = db.query(
            func.coalesce(
                func.sum(ReservaEvento.personas),
                0,
            )
        ).filter(
            ReservaEvento.evento_id == evento_id,
            ReservaEvento.estado.in_(["pendiente", "confirmada"]),
        ).scalar()

        disponibles = (
            evento.capacidad - int(ocupadas or 0)
        )

        if personas_nuevas > disponibles:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"No hay suficientes cupos para el evento "
                    f"{evento.nombre}. Disponibles: "
                    f"{max(disponibles, 0)}."
                ),
            )


# ==========================================================
# INICIAR CHECKOUT
# ==========================================================

def iniciar_checkout(
    db: Session,
    usuario: Usuario,
):

    cliente = obtener_cliente_pedidos(db, usuario)

    try:

        # Buscar y bloquear el pedido del carrito.
        pedido = db.query(Pedido).filter(
            Pedido.cliente_id == cliente.id,
            Pedido.estado == "carrito",
        ).options(
            selectinload(Pedido.detalles)
        ).with_for_update().first()

        if not pedido or not pedido.detalles:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Tu carrito está vacío.",
            )

        # Validar experiencias y actualizar precios.
        total = Decimal("0.00")

        for detalle in pedido.detalles:

            if detalle.fecha_experiencia < date.today():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Una experiencia tiene una fecha pasada.",
                )

            if detalle.tipo_experiencia == "servicio":

                experiencia = db.query(Servicio).filter(
                    Servicio.id == detalle.servicio_id,
                    Servicio.activo.is_(True),
                ).first()

            elif detalle.tipo_experiencia == "evento":

                experiencia = db.query(Evento).filter(
                    Evento.id == detalle.evento_id,
                    Evento.activo.is_(True),
                    Evento.aprobado.is_(True),
                ).first()

                if experiencia and (
                    detalle.fecha_experiencia != experiencia.fecha
                ):
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="La fecha del evento ha cambiado.",
                    )

            else:
                experiencia = None

            if not experiencia:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        f"La experiencia '{detalle.nombre_experiencia}' "
                        "ya no está disponible."
                    ),
                )

            precio_actual = Decimal(
                str(experiencia.precio)
            )

            detalle.nombre_experiencia = experiencia.nombre
            detalle.precio_unitario = precio_actual
            detalle.subtotal = (
                precio_actual * detalle.personas
            )

            total += detalle.subtotal

        # Validar disponibilidad de todas las experiencias.
        validar_disponibilidad_servicios(
            db,
            pedido.detalles,
        )

        validar_disponibilidad_eventos(
            db,
            pedido.detalles,
        )

        # --------------------------------------------------
        # GUARDAR FOTOGRAFÍA HISTÓRICA DEL COMPRADOR
        # --------------------------------------------------
        # Estos datos quedan asociados al pedido y no cambian
        # aunque el cliente actualice su perfil posteriormente.

        pedido.nombre_cliente = cliente.nombre
        pedido.apellido_cliente = cliente.apellido
        pedido.tipo_documento_cliente = cliente.tipo_documento
        pedido.numero_documento_cliente = cliente.numero_documento
        pedido.direccion_cliente = cliente.direccion
        pedido.telefono_cliente = cliente.telefono
        pedido.correo_cliente = usuario.correo

        # Actualizar pedido.
        pedido.total = total
        pedido.estado = "pendiente_pago"

        # Crear registro de pago pendiente.
        # No se generan reservas en este momento.
        pago = Pago(
            pedido_id=pedido.id,
            proveedor="azyra_pay",
            monto=total,
            moneda="COP",
            metodo=None,
            estado="pendiente",
        )

        db.add(pago)
        db.flush()

        resultado = {
            "pedido_id": pedido.id,
            "estado": pedido.estado,
            "total": pedido.total,
            "pago_id": pago.id,
            "estado_pago": pago.estado,
            "mensaje": (
                "Checkout iniciado correctamente. "
                "Continúa para seleccionar tu método de pago."
            ),
        }

        db.commit()

        return resultado

    except Exception:
        db.rollback()
        raise
