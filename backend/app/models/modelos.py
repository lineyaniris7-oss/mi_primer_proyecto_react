
from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
    func,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from app.database.conexion import Base


# TABLA: roles
class Rol(Base):
    __tablename__ = "roles"

    id = Column(Integer, primary_key=True)
    nombre = Column(String(30), nullable=False, unique=True)
    descripcion = Column(String(150))
    activo = Column(Boolean, nullable=False, default=True)

    usuarios = relationship("Usuario", back_populates="rol")

    permisos = relationship(
        "Permiso",
        secondary="roles_permisos",
        back_populates="roles",
    )


# TABLA: permisos
class Permiso(Base):
    __tablename__ = "permisos"

    id = Column(Integer, primary_key=True)
    modulo = Column(String(30), nullable=False)
    accion = Column(String(20), nullable=False)

    roles = relationship(
        "Rol",
        secondary="roles_permisos",
        back_populates="permisos",
    )

    asignaciones_usuarios = relationship(
        "UsuarioPermiso",
        back_populates="permiso",
        cascade="all, delete-orphan",
    )

    __table_args__ = (
        UniqueConstraint("modulo", "accion"),
    )


# TABLA: roles_permisos
class RolPermiso(Base):
    __tablename__ = "roles_permisos"

    rol_id = Column(
        Integer,
        ForeignKey("roles.id", ondelete="CASCADE"),
        primary_key=True,
    )

    permiso_id = Column(
        Integer,
        ForeignKey("permisos.id", ondelete="CASCADE"),
        primary_key=True,
    )


# TABLA: usuarios
class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True)
    nombre = Column(String(40), nullable=True)
    apellido = Column(String(40), nullable=True)
    correo = Column(String(60), nullable=False, unique=True)
    password_hash = Column(String(255), nullable=False)
    rol_id = Column(Integer, ForeignKey("roles.id"), nullable=False)
    activo = Column(Boolean, nullable=False, default=True)
    creado_en = Column(DateTime, server_default=func.now())

    rol = relationship("Rol", back_populates="usuarios")

    permisos_personalizados = relationship(
        "UsuarioPermiso",
        back_populates="usuario",
        cascade="all, delete-orphan",
    )

    cliente = relationship(
        "Cliente",
        back_populates="usuario",
        uselist=False,
    )

    eventos_creados = relationship(
        "Evento",
        back_populates="creador",
        foreign_keys="Evento.creador_id",
    )

    mensajes_enviados = relationship(
        "MensajeContacto",
        back_populates="usuario",
        foreign_keys="MensajeContacto.usuario_id",
    )

    respuestas_enviadas = relationship(
        "RespuestaMensaje",
        back_populates="autor",
        foreign_keys="RespuestaMensaje.autor_id",
    )


# TABLA: usuarios_permisos
class UsuarioPermiso(Base):
    __tablename__ = "usuarios_permisos"

    id = Column(Integer, primary_key=True)

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id", ondelete="CASCADE"),
        nullable=False,
    )

    permiso_id = Column(
        Integer,
        ForeignKey("permisos.id", ondelete="CASCADE"),
        nullable=False,
    )

    permitido = Column(
        Boolean,
        nullable=False,
        default=True,
        server_default="true",
    )

    usuario = relationship(
        "Usuario",
        back_populates="permisos_personalizados",
    )

    permiso = relationship(
        "Permiso",
        back_populates="asignaciones_usuarios",
    )

    __table_args__ = (
        UniqueConstraint(
            "usuario_id",
            "permiso_id",
            name="uq_usuario_permiso",
        ),
    )


# TABLA: clientes
class Cliente(Base):
    __tablename__ = "clientes"

    id = Column(Integer, primary_key=True)

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
    )

    nombre = Column(String(40), nullable=False)
    apellido = Column(String(40), nullable=False)
    tipo_documento = Column(String(2), nullable=False)
    numero_documento = Column(String(12), nullable=False, unique=True)
    direccion = Column(String(80), nullable=False)
    telefono = Column(String(10), nullable=False)
    activo = Column(Boolean, nullable=False, default=True)

    usuario = relationship("Usuario", back_populates="cliente")

    reservas = relationship(
        "Reserva",
        back_populates="cliente",
        passive_deletes="all",
    )

    reservas_eventos = relationship(
        "ReservaEvento",
        back_populates="cliente",
        passive_deletes="all",
    )


# TABLA: servicios
class Servicio(Base):
    __tablename__ = "servicios"

    id = Column(Integer, primary_key=True)
    nombre = Column(String(80), nullable=False)
    descripcion = Column(Text, nullable=False)
    precio = Column(Numeric(12, 2), nullable=False)
    duracion = Column(String(40))
    cupos = Column(Integer, nullable=False)
    imagen = Column(String(255))
    activo = Column(Boolean, nullable=False, default=True)

    reservas = relationship(
        "Reserva",
        back_populates="servicio",
    )

    __table_args__ = (
        CheckConstraint(
            "cupos >= 0",
            name="check_cupos_positivos",
        ),
    )


# TABLA: eventos
class Evento(Base):
    __tablename__ = "eventos"

    id = Column(Integer, primary_key=True)
    nombre = Column(String(100), nullable=False)
    descripcion = Column(Text, nullable=False)
    fecha = Column(Date, nullable=False)
    precio = Column(Numeric(12, 2), nullable=False)

    incluye = Column(Text)
    no_incluye = Column(Text)
    recomendaciones = Column(Text)

    capacidad = Column(
        Integer,
        nullable=False,
        default=30,
        server_default="30",
    )

    activo = Column(Boolean, nullable=False, default=True)

    creador_id = Column(
        Integer,
        ForeignKey("usuarios.id", ondelete="SET NULL"),
        nullable=True,
    )

    aprobado = Column(
        Boolean,
        nullable=False,
        default=True,
        server_default="true",
    )

    creador = relationship(
        "Usuario",
        back_populates="eventos_creados",
        foreign_keys=[creador_id],
    )

    reservas = relationship(
        "ReservaEvento",
        back_populates="evento",
    )

    imagenes = relationship(
        "ImagenEvento",
        back_populates="evento",
        cascade="all, delete-orphan",
    )

    __table_args__ = (
        CheckConstraint(
            "capacidad = 30",
            name="check_capacidad_evento_30",
        ),
        CheckConstraint(
            "precio >= 0",
            name="check_precio_evento",
        ),
    )


# TABLA: imagenes_eventos
class ImagenEvento(Base):
    __tablename__ = "imagenes_eventos"

    id = Column(Integer, primary_key=True)

    evento_id = Column(
        Integer,
        ForeignKey("eventos.id", ondelete="CASCADE"),
        nullable=False,
    )

    url = Column(String(255), nullable=False)

    evento = relationship(
        "Evento",
        back_populates="imagenes",
    )


# TABLA: reservas_eventos
class ReservaEvento(Base):
    __tablename__ = "reservas_eventos"

    id = Column(Integer, primary_key=True)

    cliente_id = Column(
        Integer,
        ForeignKey("clientes.id", ondelete="RESTRICT"),
        nullable=False,
    )

    evento_id = Column(
        Integer,
        ForeignKey("eventos.id", ondelete="RESTRICT"),
        nullable=False,
    )

    personas = Column(Integer, nullable=False)
    estado = Column(String(12), nullable=False, default="pendiente")
    creado_en = Column(DateTime, server_default=func.now())

    cliente = relationship(
        "Cliente",
        back_populates="reservas_eventos",
    )

    evento = relationship(
        "Evento",
        back_populates="reservas",
    )

    __table_args__ = (
        CheckConstraint(
            "personas > 0",
            name="check_personas_reserva_evento",
        ),
        CheckConstraint(
            "estado IN ('pendiente', 'confirmada', 'cancelada')",
            name="check_estado_reserva_evento",
        ),
    )


# TABLA: configuracion_flota
class ConfiguracionFlota(Base):
    __tablename__ = "configuracion_flota"

    id = Column(Integer, primary_key=True)
    buses_diarios = Column(Integer, nullable=False)
    guias_diarios = Column(Integer, nullable=False)
    capacidad_bus = Column(Integer, nullable=False)

    __table_args__ = (
        CheckConstraint("buses_diarios > 0", name="check_buses_diarios"),
        CheckConstraint("guias_diarios > 0", name="check_guias_diarios"),
        CheckConstraint("capacidad_bus > 0", name="check_capacidad_bus"),
    )


# TABLA: reservas
class Reserva(Base):
    __tablename__ = "reservas"

    id = Column(Integer, primary_key=True)

    cliente_id = Column(
        Integer,
        ForeignKey("clientes.id", ondelete="RESTRICT"),
        nullable=False,
    )

    servicio_id = Column(
        Integer,
        ForeignKey("servicios.id"),
        nullable=False,
    )

    fecha_reserva = Column(Date, nullable=False)
    personas = Column(Integer, nullable=False)
    estado = Column(String(12), nullable=False, default="pendiente")
    creado_en = Column(DateTime, server_default=func.now())

    cliente = relationship(
        "Cliente",
        back_populates="reservas",
    )

    servicio = relationship(
        "Servicio",
        back_populates="reservas",
    )


# TABLA: tokens_recuperacion
class TokenRecuperacion(Base):
    __tablename__ = "tokens_recuperacion"

    id = Column(Integer, primary_key=True)

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id", ondelete="CASCADE"),
        nullable=False,
    )

    token_hash = Column(
        String(64),
        nullable=False,
        unique=True,
    )

    expira_en = Column(
        DateTime(timezone=True),
        nullable=False,
    )

    usado_en = Column(
        DateTime(timezone=True),
        nullable=True,
    )

    creado_en = Column(
        DateTime,
        server_default=func.now(),
        nullable=False,
    )

    usuario = relationship("Usuario")


# TABLA: mensajes_contacto
class MensajeContacto(Base):
    __tablename__ = "mensajes_contacto"

    id = Column(Integer, primary_key=True)

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id", ondelete="CASCADE"),
        nullable=False,
    )

    asunto = Column(String(100), nullable=False)
    contenido = Column(Text, nullable=False)

    estado = Column(
        String(12),
        nullable=False,
        default="pendiente",
        server_default="pendiente",
    )

    creado_en = Column(
        DateTime,
        server_default=func.now(),
        nullable=False,
    )

    usuario = relationship(
        "Usuario",
        back_populates="mensajes_enviados",
        foreign_keys=[usuario_id],
    )

    respuestas = relationship(
        "RespuestaMensaje",
        back_populates="mensaje",
        cascade="all, delete-orphan",
    )

    __table_args__ = (
        CheckConstraint(
            "estado IN ('pendiente', 'respondido')",
            name="check_estado_mensaje",
        ),
    )


# TABLA: respuestas_mensajes
class RespuestaMensaje(Base):
    __tablename__ = "respuestas_mensajes"

    id = Column(Integer, primary_key=True)

    mensaje_id = Column(
        Integer,
        ForeignKey("mensajes_contacto.id", ondelete="CASCADE"),
        nullable=False,
    )

    autor_id = Column(
        Integer,
        ForeignKey("usuarios.id", ondelete="SET NULL"),
        nullable=True,
    )

    contenido = Column(Text, nullable=False)

    creado_en = Column(
        DateTime,
        server_default=func.now(),
        nullable=False,
    )

    mensaje = relationship(
        "MensajeContacto",
        back_populates="respuestas",
    )

    autor = relationship(
        "Usuario",
        back_populates="respuestas_enviadas",
        foreign_keys=[autor_id],
    )
