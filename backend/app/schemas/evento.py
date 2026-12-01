
from datetime import date
from decimal import Decimal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)


class EventoCreate(BaseModel):
    nombre: str = Field(min_length=3, max_length=100)
    descripcion: str = Field(min_length=10)
    fecha: date
    precio: Decimal = Field(ge=0)
    incluye: str | None = None
    no_incluye: str | None = None
    recomendaciones: str | None = None
    imagenes: list[str] = Field(default_factory=list)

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

    @field_validator(
        "incluye",
        "no_incluye",
        "recomendaciones",
    )
    @classmethod
    def limpiar_opcionales(cls, valor):
        if isinstance(valor, str):
            valor = valor.strip()
            return valor or None
        return valor

    @field_validator("imagenes")
    @classmethod
    def validar_imagenes(cls, valores):
        return [
            imagen.strip()
            for imagen in valores
            if imagen.strip()
        ]


class EventoActualizar(BaseModel):
    nombre: str | None = Field(default=None, min_length=3, max_length=100)
    descripcion: str | None = Field(default=None, min_length=10)
    fecha: date | None = None
    precio: Decimal | None = Field(default=None, ge=0)
    incluye: str | None = None
    no_incluye: str | None = None
    recomendaciones: str | None = None
    imagenes: list[str] | None = None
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

    @field_validator(
        "incluye",
        "no_incluye",
        "recomendaciones",
    )
    @classmethod
    def limpiar_opcionales(cls, valor):
        if isinstance(valor, str):
            valor = valor.strip()
            return valor or None
        return valor

    @field_validator("imagenes")
    @classmethod
    def validar_imagenes(cls, valores):
        if valores is None:
            return valores

        return [
            imagen.strip()
            for imagen in valores
            if imagen.strip()
        ]


class EventoOut(BaseModel):
    id: int
    nombre: str
    descripcion: str
    fecha: date
    precio: Decimal
    incluye: str | None
    no_incluye: str | None
    recomendaciones: str | None
    capacidad: int
    activo: bool
    creador_id: int | None
    aprobado: bool
    imagenes: list[str] = Field(default_factory=list)

    @field_validator("imagenes", mode="before")
    @classmethod
    def extraer_urls(cls, valores):
        return [
            getattr(imagen, "url", imagen)
            for imagen in (valores or [])
        ]

    model_config = ConfigDict(from_attributes=True)
