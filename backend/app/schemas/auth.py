
import re
from typing import Literal

from pydantic import (
    BaseModel,
    Field,
    field_validator,
    model_validator,
)


SOLO_LETRAS = re.compile(r"^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$")


class RegistroIn(BaseModel):
    nombre: str = Field(min_length=2, max_length=40)
    apellido: str = Field(min_length=2, max_length=40)
    tipo_documento: Literal["CC", "TI", "CE"]
    numero_documento: str = Field(pattern=r"^\d{6,12}$")
    direccion: str = Field(min_length=5, max_length=80)
    telefono: str = Field(pattern=r"^3\d{9}$")
    correo: str = Field(
        max_length=60,
        pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$"
    )
    contrasena: str = Field(max_length=64)
    confirmacion: str
    acepta_datos: bool

    @field_validator("nombre", "apellido")
    @classmethod
    def validar_letras(cls, valor):
        valor = valor.strip()

        if not SOLO_LETRAS.fullmatch(valor):
            raise ValueError("Solo se permiten letras.")

        return valor

    @field_validator("correo", mode="before")
    @classmethod
    def normalizar_correo(cls, valor):
        if isinstance(valor, str):
            return valor.strip().lower()

        return valor

    @field_validator("acepta_datos")
    @classmethod
    def validar_aceptacion(cls, valor):
        if not valor:
            raise ValueError(
                "Debes aceptar el tratamiento de datos personales."
            )

        return valor

    @model_validator(mode="after")
    def validar_contrasena(self):
        c = self.contrasena

        if len(c.encode("utf-8")) > 72:
            raise ValueError("La contraseña es demasiado larga.")

        if len(c) < 10:
            raise ValueError(
                "La contraseña debe tener mínimo 10 caracteres."
            )

        if not re.search(r"[A-ZÁÉÍÓÚÑ]", c):
            raise ValueError("La contraseña necesita una mayúscula.")

        if not re.search(r"[a-záéíóúñ]", c):
            raise ValueError("La contraseña necesita una minúscula.")

        if not re.search(r"\d", c):
            raise ValueError("La contraseña necesita un número.")

        if not re.search(r"[^A-Za-z0-9ÁÉÍÓÚáéíóúÑñ\s]", c):
            raise ValueError(
                "La contraseña necesita un carácter especial."
            )

        for parte in (self.nombre, self.apellido):
            parte = parte.strip().lower()

            if len(parte) >= 3 and parte in c.lower():
                raise ValueError(
                    "La contraseña no puede incluir tu nombre ni apellido."
                )

        if c != self.confirmacion:
            raise ValueError("Las contraseñas no coinciden.")

        return self


class LoginIn(BaseModel):
    correo: str = Field(min_length=1, max_length=60)
    contrasena: str = Field(min_length=1, max_length=64)

    @field_validator("correo", mode="before")
    @classmethod
    def normalizar_correo(cls, valor):
        if isinstance(valor, str):
            return valor.strip().lower()

        return valor

    @field_validator("contrasena")
    @classmethod
    def validar_longitud_contrasena(cls, valor):
        if len(valor.encode("utf-8")) > 72:
            raise ValueError("La contraseña es demasiado larga.")

        return valor


class RegistroOut(BaseModel):
    id: int
    correo: str
    rol: str
    mensaje: str


class UsuarioOut(BaseModel):
    id: int
    correo: str
    nombre: str
    apellido: str | None = None
    nombre_completo: str | None = None
    rol: str

    # Datos personales del cliente
    tipo_documento: str | None = None
    numero_documento: str | None = None
    direccion: str | None = None
    telefono: str | None = None


class ActualizarDatosIn(BaseModel):
    nombre: str = Field(min_length=2, max_length=40)
    apellido: str = Field(min_length=2, max_length=40)
    correo: str = Field(
        min_length=5,
        max_length=60,
        pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$"
    )

    @field_validator("nombre", "apellido")
    @classmethod
    def validar_nombres(cls, valor):
        valor = valor.strip()

        if not SOLO_LETRAS.fullmatch(valor):
            raise ValueError("Solo se permiten letras.")

        return valor

    @field_validator("correo", mode="before")
    @classmethod
    def normalizar_correo(cls, valor):
        if isinstance(valor, str):
            return valor.strip().lower()

        return valor


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    usuario: UsuarioOut


class SolicitarRecuperacionIn(BaseModel):
    correo: str = Field(min_length=1, max_length=60)

    @field_validator("correo", mode="before")
    @classmethod
    def normalizar_correo(cls, valor):
        if isinstance(valor, str):
            return valor.strip().lower()

        return valor


class RestablecerContrasenaIn(BaseModel):
    token: str = Field(min_length=1)
    nueva_contrasena: str = Field(min_length=10, max_length=64)

    @field_validator("nueva_contrasena")
    @classmethod
    def validar_longitud_bcrypt(cls, valor):
        if len(valor.encode("utf-8")) > 72:
            raise ValueError("La contraseña es demasiado larga.")

        return valor

    @model_validator(mode="after")
    def validar_seguridad(self):
        c = self.nueva_contrasena

        if not re.search(r"[A-ZÁÉÍÓÚÑ]", c):
            raise ValueError("La contraseña necesita una mayúscula.")

        if not re.search(r"[a-záéíóúñ]", c):
            raise ValueError("La contraseña necesita una minúscula.")

        if not re.search(r"\d", c):
            raise ValueError("La contraseña necesita un número.")

        if not re.search(r"[^A-Za-z0-9ÁÉÍÓÚáéíóúÑñ\s]", c):
            raise ValueError(
                "La contraseña necesita un carácter especial."
            )

        return self
