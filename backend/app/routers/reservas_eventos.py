
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.models.modelos import Usuario
from app.schemas.reserva_evento import (
    ReservaEventoCreate,
    ReservaEventoActualizar,
    ReservaEventoOut,
)
from app.services import reserva_evento_service
from app.services.seguridad import (
    exigir_permiso,
    obtener_usuario_actual,
)


router = APIRouter(
    prefix="/reservas-eventos",
    tags=["Reservas de eventos"],
)


# ==========================================
# AUTORIZAR CANCELACIÓN
# ==========================================

def autorizar_cancelacion(
    usuario: Usuario = Depends(obtener_usuario_actual),
):
    rol = (
        usuario.rol.nombre.casefold()
        if usuario and usuario.rol
        else ""
    )

    # Los clientes pueden solicitar cancelar sus propias reservas.
    if rol == "cliente":
        return usuario

    # Empleados y administradores necesitan el permiso efectivo
    # de cancelar, incluyendo los permisos personalizados.
    exigir_permiso("reservas_eventos", "cancelar")(usuario)

    return usuario


# ==========================================
# DISPONIBILIDAD
# ==========================================

@router.get("/disponibilidad/{evento_id}")
def disponibilidad_evento(
    evento_id: int,
    db: Session = Depends(get_db),
):
    return reserva_evento_service.consultar_disponibilidad_evento(
        db, evento_id
    )


# ==========================================
# CREAR RESERVA
# ==========================================

@router.post(
    "/",
    response_model=ReservaEventoOut,
    status_code=status.HTTP_201_CREATED,
)
def crear(
    datos: ReservaEventoCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("reservas_eventos", "crear")
    ),
):
    return reserva_evento_service.crear_reserva_evento(
        db, datos, usuario
    )


# ==========================================
# CONSULTAR RESERVAS
# ==========================================

@router.get(
    "/",
    response_model=list[ReservaEventoOut],
)
def listar(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("reservas_eventos", "leer")
    ),
):
    return reserva_evento_service.listar_reservas_eventos(
        db, usuario
    )


@router.get(
    "/{reserva_id}",
    response_model=ReservaEventoOut,
)
def obtener(
    reserva_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("reservas_eventos", "leer")
    ),
):
    return reserva_evento_service.obtener_reserva_evento(
        db, reserva_id, usuario
    )


# ==========================================
# ACTUALIZAR RESERVA
# ==========================================

@router.patch(
    "/{reserva_id}",
    response_model=ReservaEventoOut,
)
def actualizar(
    reserva_id: int,
    datos: ReservaEventoActualizar,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("reservas_eventos", "actualizar")
    ),
):
    return reserva_evento_service.actualizar_reserva_evento(
        db, reserva_id, datos, usuario
    )


# ==========================================
# CANCELAR RESERVA
# ==========================================

@router.patch("/{reserva_id}/cancelar")
def cancelar(
    reserva_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(autorizar_cancelacion),
):
    return reserva_evento_service.cancelar_reserva_evento(
        db, reserva_id, usuario
    )
