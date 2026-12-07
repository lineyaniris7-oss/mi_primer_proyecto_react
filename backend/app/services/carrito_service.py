
from datetime import date
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.models.modelos import (
    Usuario,
    Cliente,
    Servicio,
    Evento,
    Pedido,
    DetallePedido,
)


# ==========================================================
# OBTENER PERFIL DEL CLIENTE
# ==========================================================

def obtener_cliente(usuario: Usuario, db: Session) -> Cliente:
    rol = (
        usuario.rol.nombre.casefold()
        if usuario and usuario.rol
        else ""
    )

    if rol != "cliente":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo los clientes pueden utilizar el carrito.",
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
# OBTENER O CREAR CARRITO
# ==========================================================

def obtener_o_crear_carrito(
    db: Session,
    cliente: Cliente,
) -> Pedido:

    pedido = db.query(Pedido).filter(
        Pedido.cliente_id == cliente.id,
        Pedido.estado == "carrito",
    ).options(
        joinedload(Pedido.detalles)
    ).first()

    if pedido:
        return pedido

    pedido = Pedido(
        cliente_id=cliente.id,
        estado="carrito",
        total=Decimal("0.00"),
    )

    db.add(pedido)
    db.flush()

    return pedido


# ==========================================================
# CALCULAR TOTAL DEL PEDIDO
# ==========================================================

def calcular_total(db: Session, pedido: Pedido) -> Decimal:

    total = db.query(
        func.coalesce(
            func.sum(DetallePedido.subtotal),
            0,
        )
    ).filter(
        DetallePedido.pedido_id == pedido.id
    ).scalar()

    pedido.total = Decimal(str(total or "0.00"))

    return pedido.total


# ==========================================================
# BUSCAR SERVICIO O EVENTO
# ==========================================================

def obtener_experiencia(
    db: Session,
    tipo: str,
    experiencia_id: int,
):

    if tipo == "servicio":

        experiencia = db.query(Servicio).filter(
            Servicio.id == experiencia_id,
            Servicio.activo.is_(True),
        ).first()

        if not experiencia:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="El servicio no existe o no está disponible.",
            )

        return experiencia

    if tipo == "evento":

        experiencia = db.query(Evento).filter(
            Evento.id == experiencia_id,
            Evento.activo.is_(True),
            Evento.aprobado.is_(True),
        ).first()

        if not experiencia:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="El evento no existe o no está disponible.",
            )

        return experiencia

    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="El tipo de experiencia no es válido.",
    )


# ==========================================================
# VALIDAR FECHA
# ==========================================================

def validar_fecha(
    tipo: str,
    experiencia,
    fecha: date,
):

    if fecha < date.today():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes seleccionar una fecha pasada.",
        )

    if tipo == "evento" and fecha != experiencia.fecha:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La fecha seleccionada no corresponde a la fecha del evento.",
        )


# ==========================================================
# CONSULTAR CARRITO
# ==========================================================

def obtener_carrito(db: Session, usuario: Usuario):

    cliente = obtener_cliente(usuario, db)

    pedido = db.query(Pedido).filter(
        Pedido.cliente_id == cliente.id,
        Pedido.estado == "carrito",
    ).options(
        joinedload(Pedido.detalles)
    ).populate_existing().first()

    if not pedido:
        return {
            "pedido_id": None,
            "estado": "carrito",
            "detalles": [],
            "total": Decimal("0.00"),
        }

    total = calcular_total(db, pedido)

    db.commit()

    return {
        "pedido_id": pedido.id,
        "estado": pedido.estado,
        "detalles": pedido.detalles,
        "total": total,
    }


# ==========================================================
# AGREGAR EXPERIENCIA AL CARRITO
# ==========================================================

def agregar_experiencia(
    db: Session,
    usuario: Usuario,
    datos,
):

    cliente = obtener_cliente(usuario, db)

    try:

        experiencia = obtener_experiencia(
            db,
            datos.tipo_experiencia,
            datos.experiencia_id,
        )

        validar_fecha(
            datos.tipo_experiencia,
            experiencia,
            datos.fecha_reserva,
        )

        pedido = obtener_o_crear_carrito(db, cliente)

        if datos.tipo_experiencia == "servicio":
            filtro = DetallePedido.servicio_id == experiencia.id
            servicio_id = experiencia.id
            evento_id = None

        else:
            filtro = DetallePedido.evento_id == experiencia.id
            servicio_id = None
            evento_id = experiencia.id

        # Buscar si ya existe esa experiencia
        # para la misma fecha dentro del carrito.

        detalle = db.query(DetallePedido).filter(
            DetallePedido.pedido_id == pedido.id,
            filtro,
            DetallePedido.fecha_experiencia == datos.fecha_reserva,
        ).first()

        if detalle:

            detalle.personas += datos.personas

            detalle.subtotal = (
                Decimal(str(detalle.precio_unitario))
                * detalle.personas
            )

        else:

            precio = Decimal(str(experiencia.precio))

            detalle = DetallePedido(
                pedido=pedido,
                tipo_experiencia=datos.tipo_experiencia,
                servicio_id=servicio_id,
                evento_id=evento_id,
                nombre_experiencia=experiencia.nombre,
                fecha_experiencia=datos.fecha_reserva,
                personas=datos.personas,
                precio_unitario=precio,
                subtotal=precio * datos.personas,
            )

            db.add(detalle)

        db.flush()

        calcular_total(db, pedido)

        db.commit()

        return obtener_carrito(db, usuario)

    except Exception:
        db.rollback()
        raise


# ==========================================================
# ACTUALIZAR DETALLE DEL CARRITO
# ==========================================================

def actualizar_detalle(
    db: Session,
    usuario: Usuario,
    detalle_id: int,
    datos,
):

    cliente = obtener_cliente(usuario, db)

    detalle = db.query(DetallePedido).join(Pedido).filter(
        DetallePedido.id == detalle_id,
        Pedido.cliente_id == cliente.id,
        Pedido.estado == "carrito",
    ).first()

    if not detalle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No se encontró esta experiencia en tu carrito.",
        )

    try:

        if datos.fecha_reserva is not None:

            experiencia = obtener_experiencia(
                db,
                detalle.tipo_experiencia,
                detalle.servicio_id or detalle.evento_id,
            )

            validar_fecha(
                detalle.tipo_experiencia,
                experiencia,
                datos.fecha_reserva,
            )

            detalle.fecha_experiencia = datos.fecha_reserva

        if datos.personas is not None:
            detalle.personas = datos.personas

        detalle.subtotal = (
            Decimal(str(detalle.precio_unitario))
            * detalle.personas
        )

        pedido = db.query(Pedido).filter(
            Pedido.id == detalle.pedido_id
        ).first()

        db.flush()

        calcular_total(db, pedido)

        db.commit()

        return obtener_carrito(db, usuario)

    except Exception:
        db.rollback()
        raise


# ==========================================================
# ELIMINAR DETALLE DEL CARRITO
# ==========================================================

def eliminar_detalle(
    db: Session,
    usuario: Usuario,
    detalle_id: int,
):

    cliente = obtener_cliente(usuario, db)

    detalle = db.query(DetallePedido).join(Pedido).filter(
        DetallePedido.id == detalle_id,
        Pedido.cliente_id == cliente.id,
        Pedido.estado == "carrito",
    ).first()

    if not detalle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No se encontró esta experiencia en tu carrito.",
        )

    try:

        pedido = db.query(Pedido).filter(
            Pedido.id == detalle.pedido_id
        ).first()

        db.delete(detalle)
        db.flush()

        calcular_total(db, pedido)

        db.commit()

        return obtener_carrito(db, usuario)

    except Exception:
        db.rollback()
        raise


# ==========================================================
# VACIAR CARRITO
# ==========================================================

def vaciar_carrito(
    db: Session,
    usuario: Usuario,
):

    cliente = obtener_cliente(usuario, db)

    pedido = db.query(Pedido).filter(
        Pedido.cliente_id == cliente.id,
        Pedido.estado == "carrito",
    ).first()

    if not pedido:
        return {
            "mensaje": "El carrito ya está vacío."
        }

    try:

        db.query(DetallePedido).filter(
            DetallePedido.pedido_id == pedido.id
        ).delete(synchronize_session=False)

        pedido.total = Decimal("0.00")

        db.commit()

        return {
            "mensaje": "El carrito se vació correctamente."
        }

    except Exception:
        db.rollback()
        raise
