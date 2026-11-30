
from datetime import datetime
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)


EstadoMensaje = Literal["pendiente", "respondido"]


# CREAR MENSAJE
class MensajeCreate(BaseModel):
    asunto: str = Field(min_length=3, max_length=100)
    contenido: str = Field(min_length=10, max_length=3000)

    @field_validator("asunto", "contenido")
    @classmethod
    def validar_texto(cls, valor):
        valor = valor.strip()

        if not valor:
            raise ValueError("Este campo no puede estar vacío.")

        return valor


# CREAR RESPUESTA
class RespuestaCreate(BaseModel):
    contenido: str = Field(min_length=2, max_length=3000)

    @field_validator("contenido")
    @classmethod
    def validar_contenido(cls, valor):
        valor = valor.strip()

        if not valor:
            raise ValueError("La respuesta no puede estar vacía.")

        return valor


# RESPUESTA DE UN MENSAJE
class RespuestaOut(BaseModel):
    id: int
    mensaje_id: int
    autor_id: int | None
    contenido: str
    creado_en: datetime | None = None
    autor_nombre: str | None = None

    model_config = ConfigDict(from_attributes=True)

    @model_validator(mode="before")
    @classmethod
    def obtener_autor(cls, datos):
        if isinstance(datos, dict):
            return datos

        autor = datos.autor
        nombre = None

        if autor:
            if autor.rol and autor.rol.nombre == "Cliente" and autor.cliente:
                nombre = " ".join(
                    parte
                    for parte in (
                        autor.cliente.nombre,
                        autor.cliente.apellido,
                    )
                    if parte
                ).strip()
            else:
                nombre = " ".join(
                    parte
                    for parte in (autor.nombre, autor.apellido)
                    if parte
                ).strip()

        return {
            "id": datos.id,
            "mensaje_id": datos.mensaje_id,
            "autor_id": datos.autor_id,
            "contenido": datos.contenido,
            "creado_en": datos.creado_en,
            "autor_nombre": nombre or "Usuario no disponible",
        }


# CONSULTAR MENSAJE
class MensajeOut(BaseModel):
    id: int
    usuario_id: int
    asunto: str
    contenido: str
    estado: EstadoMensaje
    creado_en: datetime | None = None

    usuario_nombre: str | None = None
    usuario_correo: str

    respuestas: list[RespuestaOut] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)

    @model_validator(mode="before")
    @classmethod
    def obtener_usuario(cls, datos):
        if isinstance(datos, dict):
            return datos

        usuario = datos.usuario
        nombre = None

        if usuario:
            if usuario.rol and usuario.rol.nombre == "Cliente" and usuario.cliente:
                nombre = " ".join(
                    parte
                    for parte in (
                        usuario.cliente.nombre,
                        usuario.cliente.apellido,
                    )
                    if parte
                ).strip()
            else:
                nombre = " ".join(
                    parte
                    for parte in (usuario.nombre, usuario.apellido)
                    if parte
                ).strip()

        return {
            "id": datos.id,
            "usuario_id": datos.usuario_id,
            "asunto": datos.asunto,
            "contenido": datos.contenido,
            "estado": datos.estado,
            "creado_en": datos.creado_en,
            "usuario_nombre": nombre or "Usuario",
            "usuario_correo": usuario.correo if usuario else "",
            "respuestas": datos.respuestas,
        }
