
from datetime import date, datetime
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
    estado: Literal["pendiente", "confirmada"] | None = None

    @model_validator(mode="after")
    def validar_campos(self):
        if not self.model_fields_set:
            raise ValueError(
                "Debes enviar al menos un campo para actualizar."
            )

        for campo in self.model_fields_set:
            if getattr(self, campo) is None:
                raise ValueError(
                    f"El campo {campo} no puede estar vacío."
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
    creado_en: datetime | None = None

    nombre_cliente: str
    apellido_cliente: str
    nombre_servicio: str

    model_config = ConfigDict(from_attributes=True)

    @model_validator(mode="before")
    @classmethod
    def obtener_datos_relacionados(cls, datos):
        if isinstance(datos, dict):
            return datos

        return {
            "id": datos.id,
            "cliente_id": datos.cliente_id,
            "servicio_id": datos.servicio_id,
            "fecha_reserva": datos.fecha_reserva,
            "personas": datos.personas,
            "estado": datos.estado,
            "creado_en": datos.creado_en,
            "nombre_cliente": datos.cliente.nombre,
            "apellido_cliente": datos.cliente.apellido,
            "nombre_servicio": datos.servicio.nombre,
        }
