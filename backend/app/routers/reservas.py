
from datetime import date

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.models.modelos import Usuario
from app.schemas.reserva import (
    ReservaCreate,
    ReservaOut,
    ReservaActualizar,
)
from app.services.reserva_service import (
    crear_reserva,
    listar_reservas,
    obtener_reserva,
    cancelar_reserva,
    actualizar_reserva,
    consultar_disponibilidad,
)
from app.services.seguridad import (
    exigir_permiso,
    obtener_usuario_actual,
)


router = APIRouter(
    prefix="/reservas",
    tags=["Reservas"],
)


# AUTORIZAR CANCELACIÓN DE RESERVAS
def autorizar_cancelacion(
    usuario: Usuario = Depends(obtener_usuario_actual),
):
    # Los clientes pueden cancelar sus propias reservas.
    if usuario.rol.nombre == "Cliente":
        return usuario

    # Empleados y administradores necesitan permiso de actualización.
    tiene_permiso = any(
        permiso.modulo == "reservas"
        and permiso.accion == "actualizar"
        for permiso in usuario.rol.permisos
    )

    if tiene_permiso:
        return usuario

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="No tienes permiso para cancelar reservas.",
    )


# CREAR RESERVA
@router.post(
    "/",
    response_model=ReservaOut,
    status_code=status.HTTP_201_CREATED,
)
def crear(
    datos: ReservaCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("reservas", "crear")
    ),
):
    return crear_reserva(db, datos, usuario)


# CONSULTAR TODAS LAS RESERVAS
@router.get(
    "/",
    response_model=list[ReservaOut],
)
def listar(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("reservas", "leer")
    ),
):
    return listar_reservas(db, usuario)


# CONSULTAR DISPONIBILIDAD POR FECHA
@router.get("/disponibilidad/{fecha_reserva}")
def disponibilidad(
    fecha_reserva: date,
    db: Session = Depends(get_db),
):
    return consultar_disponibilidad(db, fecha_reserva)


# CONSULTAR UNA RESERVA
@router.get("/{reserva_id}", response_model=ReservaOut)
def obtener(
    reserva_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("reservas", "leer")
    ),
):
    return obtener_reserva(db, reserva_id, usuario)


# ACTUALIZAR RESERVA
@router.patch("/{reserva_id}")
def actualizar(
    reserva_id: int,
    datos: ReservaActualizar,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(
        exigir_permiso("reservas", "actualizar")
    ),
):
    return actualizar_reserva(
        db, reserva_id, datos, usuario
    )


# CANCELAR RESERVA
@router.patch("/{reserva_id}/cancelar")
def cancelar(
    reserva_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(autorizar_cancelacion),
):
    return cancelar_reserva(db, reserva_id, usuario)
