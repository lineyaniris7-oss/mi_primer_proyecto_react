
from datetime import date
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)


EstadoReserva = Literal["pendiente", "confirmada", "cancelada"]


class ReservaCreate(BaseModel):
    servicio_id: int = Field(gt=0)
    fecha_reserva: date
    personas: int = Field(gt=0)

    @field_validator("fecha_reserva")
    @classmethod
    def validar_fecha(cls, valor):
        if valor < date.today():
            raise ValueError(
                "La fecha de reserva no puede ser anterior a hoy."
            )

        return valor


class ReservaActualizar(BaseModel):
    fecha_reserva: date | None = None
    personas: int | None = Field(default=None, gt=0)
    estado: EstadoReserva | None = None

    @model_validator(mode="after")
    def validar_campos(self):
        if not self.model_fields_set:
            raise ValueError(
                "Debes enviar al menos un campo para actualizar."
            )

        if (
            self.fecha_reserva is not None
            and self.fecha_reserva < date.today()
        ):
            raise ValueError(
                "La fecha de reserva no puede ser anterior a hoy."
            )

        return self


class ReservaOut(BaseModel):
    id: int
    cliente_id: int
    servicio_id: int
    fecha_reserva: date
    personas: int
    estado: EstadoReserva

    model_config = ConfigDict(from_attributes=True)
