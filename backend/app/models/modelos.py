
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
    correo = Column(String(60), nullable=False, unique=True)
    password_hash = Column(String(255), nullable=False)
    rol_id = Column(Integer, ForeignKey("roles.id"), nullable=False)
    activo = Column(Boolean, nullable=False, default=True)
    creado_en = Column(DateTime, server_default=func.now())

    rol = relationship("Rol", back_populates="usuarios")

    cliente = relationship(
        "Cliente",
        back_populates="usuario",
        uselist=False,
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
