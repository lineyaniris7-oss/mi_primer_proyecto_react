
from decimal import Decimal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)


class ServicioCreate(BaseModel):
    nombre: str = Field(min_length=3, max_length=80)
    descripcion: str = Field(min_length=10)
    precio: Decimal = Field(ge=0)
    duracion: str | None = Field(default=None, max_length=40)
    cupos: int = Field(ge=0)
    imagen: str | None = Field(default=None, max_length=255)

    @field_validator("nombre", "descripcion")
    @classmethod
    def validar_textos(cls, valor):
        valor = valor.strip()

        if not valor:
            raise ValueError("Este campo no puede estar vacío.")

        return valor

    @field_validator("precio")
    @classmethod
    def validar_decimales(cls, valor):
        if valor.as_tuple().exponent < -2:
            raise ValueError(
                "El precio debe tener máximo dos decimales."
            )

        return valor

    @field_validator("duracion", "imagen")
    @classmethod
    def limpiar_opcionales(cls, valor):
        if isinstance(valor, str):
            valor = valor.strip()
            return valor or None

        return valor


class ServicioActualizar(BaseModel):
    nombre: str | None = Field(default=None, min_length=3, max_length=80)
    descripcion: str | None = Field(default=None, min_length=10)
    precio: Decimal | None = Field(default=None, ge=0)
    duracion: str | None = Field(default=None, max_length=40)
    cupos: int | None = Field(default=None, ge=0)
    imagen: str | None = Field(default=None, max_length=255)
    activo: bool | None = None

    @field_validator("nombre", "descripcion")
    @classmethod
    def validar_textos(cls, valor):
        if valor is None:
            return valor

        valor = valor.strip()

        if not valor:
            raise ValueError("Este campo no puede estar vacío.")

        return valor

    @field_validator("precio")
    @classmethod
    def validar_decimales(cls, valor):
        if valor is not None and valor.as_tuple().exponent < -2:
            raise ValueError(
                "El precio debe tener máximo dos decimales."
            )

        return valor

    @field_validator("duracion", "imagen")
    @classmethod
    def limpiar_opcionales(cls, valor):
        if isinstance(valor, str):
            valor = valor.strip()
            return valor or None

        return valor


class ServicioOut(BaseModel):
    id: int
    nombre: str
    descripcion: str
    precio: Decimal
    duracion: str | None
    cupos: int
    imagen: str | None
    activo: bool

    model_config = ConfigDict(from_attributes=True)
