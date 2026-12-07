
from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import relationship

from app.database.conexion import Base


# ==========================================================
# TABLA: roles
# ==========================================================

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


# ==========================================================
# TABLA: permisos
# ==========================================================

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


# ==========================================================
# TABLA: roles_permisos
# ==========================================================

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


# ==========================================================
# TABLA: usuarios
# ==========================================================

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


# ==========================================================
# TABLA: usuarios_permisos
# ==========================================================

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


# ==========================================================
# TABLA: clientes
# ==========================================================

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

    pedidos = relationship(
        "Pedido",
        back_populates="cliente",
        passive_deletes="all",
    )


# ==========================================================
# TABLA: servicios
# ==========================================================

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

    detalles_pedidos = relationship(
        "DetallePedido",
        back_populates="servicio",
    )

    __table_args__ = (
        CheckConstraint(
            "cupos >= 0",
            name="check_cupos_positivos",
        ),
    )


# ==========================================================
# TABLA: eventos
# ==========================================================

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

    detalles_pedidos = relationship(
        "DetallePedido",
        back_populates="evento",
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


# ==========================================================
# TABLA: imagenes_eventos
# ==========================================================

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


# ==========================================================
# TABLA: reservas_eventos
# ==========================================================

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

    detalle_pedido = relationship(
        "DetallePedido",
        back_populates="reserva_evento",
        uselist=False,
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


# ==========================================================
# TABLA: configuracion_flota
# ==========================================================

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


# ==========================================================
# TABLA: reservas
# ==========================================================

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

    detalle_pedido = relationship(
        "DetallePedido",
        back_populates="reserva",
        uselist=False,
    )


# ==========================================================
# TABLA: pedidos
# ==========================================================

class Pedido(Base):
    __tablename__ = "pedidos"

    id = Column(Integer, primary_key=True)
        # Fotografía histórica de los datos del comprador
    nombre_cliente = Column(String(40), nullable=True)
    apellido_cliente = Column(String(40), nullable=True)
    tipo_documento_cliente = Column(String(2), nullable=True)
    numero_documento_cliente = Column(String(12), nullable=True)
    direccion_cliente = Column(String(80), nullable=True)
    telefono_cliente = Column(String(10), nullable=True)
    correo_cliente = Column(String(60), nullable=True)

    cliente_id = Column(
        Integer,
        ForeignKey("clientes.id", ondelete="RESTRICT"),
        nullable=False,
    )

    total = Column(
        Numeric(12, 2),
        nullable=False,
        default=0,
        server_default="0",
    )

    estado = Column(
        String(20),
        nullable=False,
        default="carrito",
        server_default="carrito",
    )

    creado_en = Column(
        DateTime,
        nullable=False,
        server_default=func.now(),
    )

    actualizado_en = Column(
        DateTime,
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    cliente = relationship(
        "Cliente",
        back_populates="pedidos",
    )

    detalles = relationship(
        "DetallePedido",
        back_populates="pedido",
        cascade="all, delete-orphan",
    )

    pagos = relationship(
        "Pago",
        back_populates="pedido",
        cascade="all, delete-orphan",
    )

    __table_args__ = (
        CheckConstraint(
            "total >= 0",
            name="check_total_pedido",
        ),
        CheckConstraint(
            """
            estado IN (
                'carrito',
                'pendiente_pago',
                'pagado',
                'pago_fallido',
                'cancelado',
                'expirado'
            )
            """,
            name="check_estado_pedido",
        ),
        Index(
            "uq_pedido_carrito_cliente",
            "cliente_id",
            unique=True,
            postgresql_where=(estado == "carrito"),
        ),
    )


# ==========================================================
# TABLA: pagos
# ==========================================================

class Pago(Base):
    __tablename__ = "pagos"

    id = Column(Integer, primary_key=True)

    pedido_id = Column(
        Integer,
        ForeignKey("pedidos.id", ondelete="CASCADE"),
        nullable=False,
    )

    proveedor = Column(
        String(30),
        nullable=False,
    )

    referencia_proveedor = Column(
        String(100),
        nullable=True,
        unique=True,
    )

    monto = Column(
        Numeric(12, 2),
        nullable=False,
    )

    moneda = Column(
        String(3),
        nullable=False,
        default="COP",
        server_default="COP",
    )

    metodo = Column(
        String(30),
        nullable=True,
    )

    estado = Column(
        String(15),
        nullable=False,
        default="pendiente",
        server_default="pendiente",
    )

    resultado_interno = Column(
        String(15),
        nullable=True,
    )

    resolver_en = Column(
        DateTime,
        nullable=True,
    )

    intentos_procesamiento = Column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )

    procesado_en = Column(
        DateTime,
        nullable=True,
    )

    url_pago = Column(Text, nullable=True)

    creado_en = Column(
        DateTime,
        nullable=False,
        server_default=func.now(),
    )

    actualizado_en = Column(
        DateTime,
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    pedido = relationship(
        "Pedido",
        back_populates="pagos",
    )

    __table_args__ = (
        CheckConstraint(
            "monto >= 0",
            name="check_monto_pago",
        ),
        CheckConstraint(
            """
            estado IN (
                'pendiente',
                'aprobado',
                'rechazado',
                'error',
                'anulado'
            )
            """,
            name="check_estado_pago",
        ),
    )


# ==========================================================
# TABLA: detalles_pedidos
# ==========================================================

class DetallePedido(Base):
    __tablename__ = "detalles_pedidos"

    id = Column(Integer, primary_key=True)

    pedido_id = Column(
        Integer,
        ForeignKey("pedidos.id", ondelete="CASCADE"),
        nullable=False,
    )

    tipo_experiencia = Column(
        String(10),
        nullable=False,
    )

    servicio_id = Column(
        Integer,
        ForeignKey("servicios.id", ondelete="RESTRICT"),
        nullable=True,
    )

    evento_id = Column(
        Integer,
        ForeignKey("eventos.id", ondelete="RESTRICT"),
        nullable=True,
    )

    reserva_id = Column(
        Integer,
        ForeignKey("reservas.id", ondelete="RESTRICT"),
        nullable=True,
        unique=True,
    )

    reserva_evento_id = Column(
        Integer,
        ForeignKey("reservas_eventos.id", ondelete="RESTRICT"),
        nullable=True,
        unique=True,
    )

    nombre_experiencia = Column(
        String(100),
        nullable=False,
    )

    fecha_experiencia = Column(
        Date,
        nullable=False,
    )

    personas = Column(
        Integer,
        nullable=False,
    )

    precio_unitario = Column(
        Numeric(12, 2),
        nullable=False,
    )

    subtotal = Column(
        Numeric(12, 2),
        nullable=False,
    )

    pedido = relationship(
        "Pedido",
        back_populates="detalles",
    )

    servicio = relationship(
        "Servicio",
        back_populates="detalles_pedidos",
    )

    evento = relationship(
        "Evento",
        back_populates="detalles_pedidos",
    )

    reserva = relationship(
        "Reserva",
        back_populates="detalle_pedido",
    )

    reserva_evento = relationship(
        "ReservaEvento",
        back_populates="detalle_pedido",
    )

    __table_args__ = (
        CheckConstraint(
            """
            (
                tipo_experiencia = 'servicio'
                AND servicio_id IS NOT NULL
                AND evento_id IS NULL
                AND reserva_evento_id IS NULL
            )
            OR
            (
                tipo_experiencia = 'evento'
                AND evento_id IS NOT NULL
                AND servicio_id IS NULL
                AND reserva_id IS NULL
            )
            """,
            name="check_tipo_experiencia_detalle",
        ),
        CheckConstraint(
            "personas > 0",
            name="check_personas_detalle_pedido",
        ),
        CheckConstraint(
            "precio_unitario >= 0",
            name="check_precio_unitario_detalle",
        ),
        CheckConstraint(
            "subtotal >= 0",
            name="check_subtotal_detalle",
        ),
        CheckConstraint(
            "subtotal = precio_unitario * personas",
            name="check_calculo_subtotal_detalle",
        ),
    )


# ==========================================================
# TABLA: tokens_recuperacion
# ==========================================================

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


# ==========================================================
# TABLA: mensajes_contacto
# ==========================================================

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


# ==========================================================
# TABLA: respuestas_mensajes
# ==========================================================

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
