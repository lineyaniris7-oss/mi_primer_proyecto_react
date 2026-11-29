
from datetime import date, datetime
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    model_validator,
)


EstadoReservaEvento = Literal[
    "pendiente",
    "confirmada",
    "cancelada",
]


class ReservaEventoCreate(BaseModel):
    evento_id: int = Field(gt=0)
    personas: int = Field(gt=0)


class ReservaEventoActualizar(BaseModel):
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

        return self


class ReservaEventoOut(BaseModel):
    id: int
    cliente_id: int
    evento_id: int
    personas: int
    estado: EstadoReservaEvento
    creado_en: datetime | None = None

    nombre_cliente: str
    apellido_cliente: str
    nombre_evento: str
    fecha_evento: date

    model_config = ConfigDict(from_attributes=True)

    @model_validator(mode="before")
    @classmethod
    def obtener_datos_relacionados(cls, datos):
        if isinstance(datos, dict):
            return datos

        return {
            "id": datos.id,
            "cliente_id": datos.cliente_id,
            "evento_id": datos.evento_id,
            "personas": datos.personas,
            "estado": datos.estado,
            "creado_en": datos.creado_en,
            "nombre_cliente": datos.cliente.nombre,
            "apellido_cliente": datos.cliente.apellido,
            "nombre_evento": datos.evento.nombre,
            "fecha_evento": datos.evento.fecha,
        }
