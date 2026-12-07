
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.models.modelos import Usuario
from app.schemas.carrito import (
    CarritoAgregar,
    CarritoActualizar,
    CarritoOut,
)
from app.services.carrito_service import (
    obtener_carrito,
    agregar_experiencia,
    actualizar_detalle,
    eliminar_detalle,
    vaciar_carrito,
)
from app.services.seguridad import obtener_usuario_actual


router = APIRouter(
    prefix="/carrito",
    tags=["Carrito"],
)


@router.get("/", response_model=CarritoOut)
def consultar_carrito(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual),
):
    return obtener_carrito(db, usuario)


@router.post(
    "/agregar",
    response_model=CarritoOut,
    status_code=status.HTTP_201_CREATED,
)
def agregar_al_carrito(
    datos: CarritoAgregar,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual),
):
    return agregar_experiencia(db, usuario, datos)


@router.patch(
    "/detalle/{detalle_id}",
    response_model=CarritoOut,
)
def modificar_detalle(
    detalle_id: int,
    datos: CarritoActualizar,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual),
):
    return actualizar_detalle(db, usuario, detalle_id, datos)


@router.delete(
    "/detalle/{detalle_id}",
    response_model=CarritoOut,
)
def quitar_del_carrito(
    detalle_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual),
):
    return eliminar_detalle(db, usuario, detalle_id)


@router.delete("/vaciar")
def limpiar_carrito(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual),
):
    return vaciar_carrito(db, usuario)
