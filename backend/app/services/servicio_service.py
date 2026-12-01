
from fastapi import HTTPException, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.modelos import Servicio
from app.schemas.servicio import (
    ServicioCreate,
    ServicioActualizar,
)


def exigir_administrador(usuario):
    rol = (
        usuario.rol.nombre.casefold()
        if usuario and usuario.rol
        else ""
    )

    if rol != "administrador":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo el administrador puede eliminar servicios.",
        )


def listar_servicios(db: Session):
    return (
        db.query(Servicio)
        .filter(Servicio.activo.is_(True))
        .order_by(Servicio.id.desc())
        .all()
    )


def obtener_servicio(db: Session, servicio_id: int):
    servicio = (
        db.query(Servicio)
        .filter(
            Servicio.id == servicio_id,
            Servicio.activo.is_(True),
        )
        .first()
    )

    if not servicio:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Servicio no encontrado.",
        )

    return servicio


def crear_servicio(db: Session, datos: ServicioCreate):
    servicio = Servicio(**datos.model_dump())

    try:
        db.add(servicio)
        db.commit()
        db.refresh(servicio)

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible crear el servicio.",
        )

    return servicio


def actualizar_servicio(
    db: Session,
    servicio_id: int,
    datos: ServicioActualizar,
):
    servicio = obtener_servicio(db, servicio_id)

    cambios = datos.model_dump(exclude_unset=True)

    if not cambios:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Debes enviar al menos un campo para actualizar.",
        )

    campos_obligatorios = {
        "nombre",
        "descripcion",
        "precio",
        "cupos",
        "activo",
    }

    for campo, valor in cambios.items():

        if campo in campos_obligatorios and valor is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"El campo {campo} no puede ser nulo.",
            )

        setattr(servicio, campo, valor)

    try:
        db.commit()
        db.refresh(servicio)

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible actualizar el servicio.",
        )

    return servicio


def eliminar_servicio(
    db: Session,
    servicio_id: int,
    usuario,
):
    exigir_administrador(usuario)

    servicio = obtener_servicio(db, servicio_id)

    # Desactivación lógica: conserva el registro en la base de datos.
    servicio.activo = False

    try:
        db.commit()

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible desactivar el servicio.",
        )

    return {
        "mensaje": "Servicio desactivado correctamente."
    }
