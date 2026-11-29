from fastapi import HTTPException, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.modelos import ConfiguracionFlota
from app.schemas.configuracion_flota import (
    ConfiguracionFlotaCreate,
    ConfiguracionFlotaActualizar,
)


def obtener_configuracion_flota(db: Session):
    return db.query(ConfiguracionFlota).first()


def crear_configuracion_flota(
    db: Session,
    datos: ConfiguracionFlotaCreate,
):
    existente = obtener_configuracion_flota(db)

    if existente:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="La configuración de la flota ya existe.",
        )

    configuracion = ConfiguracionFlota(**datos.model_dump())

    try:
        db.add(configuracion)
        db.commit()
        db.refresh(configuracion)
        return configuracion

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al guardar la configuración de la flota.",
        )


def actualizar_configuracion_flota(
    db: Session,
    datos: ConfiguracionFlotaActualizar,
):
    configuracion = obtener_configuracion_flota(db)

    if not configuracion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No existe una configuración de flota.",
        )

    cambios = datos.model_dump(exclude_unset=True)

    if not cambios:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Debes enviar al menos un dato para actualizar.",
        )

    for campo, valor in cambios.items():
        if valor is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"El campo {campo} no puede estar vacío.",
            )

        setattr(configuracion, campo, valor)

    try:
        db.commit()
        db.refresh(configuracion)
        return configuracion

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al actualizar la configuración de la flota.",
        )