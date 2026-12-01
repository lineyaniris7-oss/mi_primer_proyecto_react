
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


# CREAR RESERVA DE EVENTO
class ReservaEventoCreate(BaseModel):
    evento_id: int = Field(gt=0)
    personas: int = Field(gt=0)


# ACTUALIZAR RESERVA DE EVENTO
class ReservaEventoActualizar(BaseModel):
    personas: int | None = Field(default=None, gt=0)
    estado: Literal["pendiente", "confirmada"] | None = None

    @model_validator(mode="after")
    def validar_datos(self):
        if not self.model_fields_set:
            raise ValueError("Debes enviar al menos un campo para actualizar.")

        for campo in self.model_fields_set:
            if getattr(self, campo) is None:
                raise ValueError(
                    f"El campo {campo} no puede ser nulo."
                )

        return self


# RESPUESTA DE RESERVA DE EVENTO
class ReservaEventoOut(BaseModel):
    id: int
    cliente_id: int
    evento_id: int
    personas: int
    estado: str
    creado_en: datetime

    model_config = ConfigDict(from_attributes=True)
