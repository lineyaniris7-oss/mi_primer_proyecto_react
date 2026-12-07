
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, selectinload

from app.database.conexion import get_db
from app.models.modelos import Usuario, Cliente, Pedido

from app.schemas.pedido import (
    PedidoOut,
    PedidoGestionOut,
    CheckoutOut,
    AzyraPayCreate,
    AzyraPayOut,
)

from app.services.pedido_service import (
    listar_mis_pedidos,
    obtener_mi_pedido,
    listar_pedidos_gestion,
    obtener_pedido_gestion,
    iniciar_checkout,
)

from app.services.azyra_pay_service import (
    procesar_pago_azyra,
)

from app.services.seguridad import (
    exigir_permiso,
)


router = APIRouter(
    prefix="/pedidos",
    tags=["Pedidos"],
)


# ==========================================================
# HISTORIAL DE COMPRAS DEL CLIENTE
# ==========================================================

@router.get(
    "/mis-pedidos",
    response_model=list[PedidoOut],
)
def mis_pedidos(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("pedidos", "leer")
    ),
):
    return listar_mis_pedidos(db, usuario)


# ==========================================================
# CONSULTAR ESTADO DE UN PEDIDO
# Permite consultar pedidos pendientes y finalizados.
# No genera ni modifica reservas.
# ==========================================================

@router.get(
    "/mis-pedidos/{pedido_id}/estado",
    response_model=PedidoOut,
)
def consultar_estado_mi_pedido(
    pedido_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("pedidos", "leer")
    ),
):
    rol = (
        usuario.rol.nombre.casefold()
        if usuario and usuario.rol
        else ""
    )

    if rol != "cliente":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Esta consulta es exclusiva para clientes.",
        )

    cliente = db.query(Cliente).filter(
        Cliente.usuario_id == usuario.id
    ).first()

    if not cliente:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No se encontró el perfil del cliente.",
        )

    pedido = db.query(Pedido).filter(
        Pedido.id == pedido_id,
        Pedido.cliente_id == cliente.id,
    ).options(
        selectinload(Pedido.cliente).selectinload(Cliente.usuario),
        selectinload(Pedido.detalles),
        selectinload(Pedido.pagos),
    ).first()

    if not pedido:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No se encontró el pedido o no tienes acceso a él.",
        )

    return pedido


# ==========================================================
# CONSULTAR UNA COMPRA DEL CLIENTE
# Solo compras pagadas.
# ==========================================================

@router.get(
    "/mis-pedidos/{pedido_id}",
    response_model=PedidoOut,
)
def detalle_mi_pedido(
    pedido_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("pedidos", "leer")
    ),
):
    return obtener_mi_pedido(
        db,
        usuario,
        pedido_id,
    )


# ==========================================================
# INICIAR CHECKOUT
# ==========================================================

@router.post(
    "/checkout",
    response_model=CheckoutOut,
)
def checkout(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("pedidos", "comprar")
    ),
):
    return iniciar_checkout(
        db,
        usuario,
    )


# ==========================================================
# PROCESAR PAGO CON AZYRA PAY
# ==========================================================

@router.post(
    "/{pedido_id}/pagar",
    response_model=AzyraPayOut,
)
def pagar_pedido(
    pedido_id: int,
    datos: AzyraPayCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("pedidos", "comprar")
    ),
):
    return procesar_pago_azyra(
        db=db,
        usuario=usuario,
        pedido_id=pedido_id,
        metodo_pago=datos.metodo_pago,
        banco=datos.banco,
    )


# ==========================================================
# LISTAR PEDIDOS PARA ADMINISTRACIÓN
# ==========================================================

@router.get(
    "/",
    response_model=list[PedidoGestionOut],
)
def listar(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("pedidos", "leer")
    ),
):
    rol = (
        usuario.rol.nombre.casefold()
        if usuario and usuario.rol
        else ""
    )

    if rol == "cliente":
        return listar_mis_pedidos(db, usuario)

    return listar_pedidos_gestion(db)


# ==========================================================
# CONSULTAR PEDIDO PARA ADMINISTRACIÓN
# ==========================================================

@router.get(
    "/{pedido_id}",
    response_model=PedidoGestionOut,
)
def obtener(
    pedido_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("pedidos", "leer")
    ),
):
    rol = (
        usuario.rol.nombre.casefold()
        if usuario and usuario.rol
        else ""
    )

    if rol == "cliente":
        return obtener_mi_pedido(
            db,
            usuario,
            pedido_id,
        )

    return obtener_pedido_gestion(
        db,
        pedido_id,
    )
