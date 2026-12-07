
from datetime import date
from decimal import Decimal
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    model_validator,
)


TipoExperiencia = Literal["servicio", "evento"]


# ==========================================================
# AGREGAR EXPERIENCIA
# ==========================================================

class CarritoAgregar(BaseModel):

    tipo_experiencia: TipoExperiencia

    experiencia_id: int = Field(gt=0)

    fecha_reserva: date

    personas: int = Field(gt=0)


# ==========================================================
# ACTUALIZAR DETALLE
# ==========================================================

class CarritoActualizar(BaseModel):

    fecha_reserva: date | None = None

    personas: int | None = Field(
        default=None,
        gt=0,
    )

    @model_validator(mode="after")
    def validar_datos(self):

        if (
            self.fecha_reserva is None
            and self.personas is None
        ):
            raise ValueError(
                "Debes indicar la fecha o la cantidad de personas."
            )

        if (
            self.fecha_reserva is not None
            and self.fecha_reserva < date.today()
        ):
            raise ValueError(
                "No puedes seleccionar una fecha pasada."
            )

        return self


# ==========================================================
# RESPUESTA DE CADA DETALLE
# ==========================================================

class CarritoDetalleOut(BaseModel):

    id: int

    tipo_experiencia: str

    servicio_id: int | None = None

    evento_id: int | None = None

    nombre_experiencia: str

    fecha_reserva: date = Field(
        validation_alias="fecha_experiencia",
        serialization_alias="fecha_reserva",
    )

    personas: int

    precio_unitario: Decimal

    subtotal: Decimal

    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,
    )


# ==========================================================
# RESPUESTA DEL CARRITO
# ==========================================================

class CarritoOut(BaseModel):

    pedido_id: int | None = None

    estado: str

    detalles: list[CarritoDetalleOut] = []

    total: Decimal

    model_config = ConfigDict(
        from_attributes=True,
    )
