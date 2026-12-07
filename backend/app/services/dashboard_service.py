from datetime import date, datetime
from decimal import Decimal

from sqlalchemy.orm import Session

from app.models.modelos import (
    Usuario,
    Rol,
    Cliente,
    Servicio,
    Evento,
    Reserva,
    ReservaEvento,
    MensajeContacto,
)


MESES = [
    "Ene", "Feb", "Mar", "Abr", "May", "Jun",
    "Jul", "Ago", "Sep", "Oct", "Nov", "Dic",
]


def obtener_estadisticas_dashboard(db: Session):
    hoy = date.today()
    anio_actual = hoy.year

    # -------------------------------------------------
    # USUARIOS
    # -------------------------------------------------

    total_usuarios = db.query(Usuario).count()

    usuarios_activos = db.query(Usuario).filter(
        Usuario.activo.is_(True)
    ).count()

    usuarios_inactivos = db.query(Usuario).filter(
        Usuario.activo.is_(False)
    ).count()

    total_clientes = (
        db.query(Usuario)
        .join(Usuario.rol)
        .filter(Rol.nombre.ilike("cliente"))
        .count()
    )

    total_empleados = (
        db.query(Usuario)
        .join(Usuario.rol)
        .filter(Rol.nombre.ilike("empleado"))
        .count()
    )

    total_administradores = (
        db.query(Usuario)
        .join(Usuario.rol)
        .filter(Rol.nombre.ilike("administrador"))
        .count()
    )

    distribucion_roles = [
        {
            "rol": rol.nombre,
            "total": db.query(Usuario).filter(
                Usuario.rol_id == rol.id
            ).count(),
        }
        for rol in db.query(Rol).order_by(Rol.nombre).all()
    ]

    # -------------------------------------------------
    # SERVICIOS
    # -------------------------------------------------

    total_servicios = db.query(Servicio).count()

    servicios_activos = db.query(Servicio).filter(
        Servicio.activo.is_(True)
    ).count()

    servicios_inactivos = db.query(Servicio).filter(
        Servicio.activo.is_(False)
    ).count()

    # -------------------------------------------------
    # EVENTOS
    # -------------------------------------------------

    total_eventos = db.query(Evento).count()

    eventos_activos = db.query(Evento).filter(
        Evento.activo.is_(True)
    ).count()

    eventos_inactivos = db.query(Evento).filter(
        Evento.activo.is_(False)
    ).count()

    eventos_aprobados = db.query(Evento).filter(
        Evento.aprobado.is_(True)
    ).count()

    eventos_pendientes_aprobacion = db.query(Evento).filter(
        Evento.aprobado.is_(False)
    ).count()

    proximos_eventos = (
        db.query(Evento)
        .filter(
            Evento.fecha >= hoy,
            Evento.activo.is_(True),
            Evento.aprobado.is_(True),
        )
        .order_by(Evento.fecha.asc())
        .limit(5)
        .all()
    )

    lista_proximos_eventos = [
        {
            "id": evento.id,
            "nombre": evento.nombre,
            "fecha": evento.fecha,
            "precio": float(evento.precio or 0),
        }
        for evento in proximos_eventos
    ]

    # -------------------------------------------------
    # RESERVAS DE SERVICIOS
    # -------------------------------------------------

    total_reservas_servicios = db.query(Reserva).count()

    pendientes_servicios = db.query(Reserva).filter(
        Reserva.estado == "pendiente"
    ).count()

    confirmadas_servicios = db.query(Reserva).filter(
        Reserva.estado == "confirmada"
    ).count()

    canceladas_servicios = db.query(Reserva).filter(
        Reserva.estado == "cancelada"
    ).count()

    # -------------------------------------------------
    # RESERVAS DE EVENTOS
    # -------------------------------------------------

    total_reservas_eventos = db.query(ReservaEvento).count()

    pendientes_eventos = db.query(ReservaEvento).filter(
        ReservaEvento.estado == "pendiente"
    ).count()

    confirmadas_eventos = db.query(ReservaEvento).filter(
        ReservaEvento.estado == "confirmada"
    ).count()

    canceladas_eventos = db.query(ReservaEvento).filter(
        ReservaEvento.estado == "cancelada"
    ).count()

    # -------------------------------------------------
    # CONSOLIDADO DE RESERVAS
    # -------------------------------------------------

    total_reservas = (
        total_reservas_servicios + total_reservas_eventos
    )

    reservas_pendientes = (
        pendientes_servicios + pendientes_eventos
    )

    reservas_confirmadas = (
        confirmadas_servicios + confirmadas_eventos
    )

    reservas_canceladas = (
        canceladas_servicios + canceladas_eventos
    )

    # -------------------------------------------------
    # INGRESOS ESTIMADOS
    # Solo reservas confirmadas.
    # -------------------------------------------------

    ingresos_servicios = (
        db.query(Reserva, Servicio.precio)
        .join(
            Servicio,
            Reserva.servicio_id == Servicio.id,
        )
        .filter(Reserva.estado == "confirmada")
        .all()
    )

    total_ingresos_servicios = sum(
        (
            Decimal(str(precio or 0)) * reserva.personas
            for reserva, precio in ingresos_servicios
        ),
        Decimal("0"),
    )

    ingresos_eventos = (
        db.query(ReservaEvento, Evento.precio)
        .join(
            Evento,
            ReservaEvento.evento_id == Evento.id,
        )
        .filter(ReservaEvento.estado == "confirmada")
        .all()
    )

    total_ingresos_eventos = sum(
        (
            Decimal(str(precio or 0)) * reserva.personas
            for reserva, precio in ingresos_eventos
        ),
        Decimal("0"),
    )

    ingresos_estimados = (
        total_ingresos_servicios + total_ingresos_eventos
    )

    # -------------------------------------------------
    # MENSAJES
    # -------------------------------------------------

    total_mensajes = db.query(MensajeContacto).count()

    mensajes_pendientes = db.query(MensajeContacto).filter(
        MensajeContacto.estado == "pendiente"
    ).count()

    mensajes_respondidos = db.query(MensajeContacto).filter(
        MensajeContacto.estado == "respondido"
    ).count()

    # -------------------------------------------------
    # RESERVAS POR MES
    # Se agrupan por fecha de creación.
    # -------------------------------------------------

    reservas_por_mes = [
        {
            "mes": MESES[indice],
            "servicios": 0,
            "eventos": 0,
            "total": 0,
        }
        for indice in range(12)
    ]

    reservas_servicios_anio = db.query(Reserva).filter(
        Reserva.creado_en.isnot(None)
    ).all()

    for reserva in reservas_servicios_anio:
        if reserva.creado_en.year == anio_actual:
            indice = reserva.creado_en.month - 1
            reservas_por_mes[indice]["servicios"] += 1
            reservas_por_mes[indice]["total"] += 1

    reservas_eventos_anio = db.query(ReservaEvento).filter(
        ReservaEvento.creado_en.isnot(None)
    ).all()

    for reserva in reservas_eventos_anio:
        if reserva.creado_en.year == anio_actual:
            indice = reserva.creado_en.month - 1
            reservas_por_mes[indice]["eventos"] += 1
            reservas_por_mes[indice]["total"] += 1

    # -------------------------------------------------
    # ACTIVIDAD RECIENTE
    # Usuarios, reservas y mensajes.
    # Los eventos no tienen fecha de creación.
    # -------------------------------------------------

    actividades = []

    ultimos_usuarios = (
        db.query(Usuario)
        .filter(Usuario.creado_en.isnot(None))
        .order_by(Usuario.creado_en.desc())
        .limit(10)
        .all()
    )

    for usuario in ultimos_usuarios:
        actividades.append({
            "tipo": "usuario",
            "descripcion": (
                f"Nuevo usuario registrado: "
                f"{usuario.nombre or ''} {usuario.apellido or ''}".strip()
            ),
            "fecha": usuario.creado_en,
        })

    ultimas_reservas = (
        db.query(Reserva, Usuario)
        .join(Cliente, Reserva.cliente_id == Cliente.id)
        .join(Usuario, Cliente.usuario_id == Usuario.id)
        .filter(Reserva.creado_en.isnot(None))
        .order_by(Reserva.creado_en.desc())
        .limit(10)
        .all()
    )

    for reserva, usuario in ultimas_reservas:
        actividades.append({
            "tipo": "reserva_servicio",
            "descripcion": (
                f"Reserva de servicio de "
                f"{usuario.nombre or ''} {usuario.apellido or ''}".strip()
            ),
            "estado": reserva.estado,
            "fecha": reserva.creado_en,
        })

    ultimas_reservas_eventos = (
        db.query(ReservaEvento, Usuario)
        .join(
            Cliente,
            ReservaEvento.cliente_id == Cliente.id,
        )
        .join(
            Usuario,
            Cliente.usuario_id == Usuario.id,
        )
        .filter(ReservaEvento.creado_en.isnot(None))
        .order_by(ReservaEvento.creado_en.desc())
        .limit(10)
        .all()
    )

    for reserva, usuario in ultimas_reservas_eventos:
        actividades.append({
            "tipo": "reserva_evento",
            "descripcion": (
                f"Reserva de evento de "
                f"{usuario.nombre or ''} {usuario.apellido or ''}".strip()
            ),
            "estado": reserva.estado,
            "fecha": reserva.creado_en,
        })

    ultimos_mensajes = (
        db.query(MensajeContacto, Usuario)
        .join(
            Usuario,
            MensajeContacto.usuario_id == Usuario.id,
        )
        .filter(MensajeContacto.creado_en.isnot(None))
        .order_by(MensajeContacto.creado_en.desc())
        .limit(10)
        .all()
    )

    for mensaje, usuario in ultimos_mensajes:
        actividades.append({
            "tipo": "mensaje",
            "descripcion": (
                f"Nuevo mensaje de "
                f"{usuario.nombre or ''} {usuario.apellido or ''}".strip()
            ),
            "estado": mensaje.estado,
            "fecha": mensaje.creado_en,
        })

    actividades.sort(
        key=lambda actividad: actividad["fecha"] or datetime.min,
        reverse=True,
    )

    actividades_recientes = actividades[:10]

    # -------------------------------------------------
    # RESPUESTA FINAL
    # -------------------------------------------------

    return {
        "fecha_actualizacion": datetime.now(),

        "usuarios": {
            "total": total_usuarios,
            "activos": usuarios_activos,
            "inactivos": usuarios_inactivos,
            "clientes": total_clientes,
            "empleados": total_empleados,
            "administradores": total_administradores,
            "distribucion_roles": distribucion_roles,
        },

        "servicios": {
            "total": total_servicios,
            "activos": servicios_activos,
            "inactivos": servicios_inactivos,
        },

        "eventos": {
            "total": total_eventos,
            "activos": eventos_activos,
            "inactivos": eventos_inactivos,
            "aprobados": eventos_aprobados,
            "pendientes_aprobacion": eventos_pendientes_aprobacion,
            "proximos": lista_proximos_eventos,
        },

        "reservas": {
            "total": total_reservas,
            "pendientes": reservas_pendientes,
            "confirmadas": reservas_confirmadas,
            "canceladas": reservas_canceladas,

            "servicios": {
                "total": total_reservas_servicios,
                "pendientes": pendientes_servicios,
                "confirmadas": confirmadas_servicios,
                "canceladas": canceladas_servicios,
            },

            "eventos": {
                "total": total_reservas_eventos,
                "pendientes": pendientes_eventos,
                "confirmadas": confirmadas_eventos,
                "canceladas": canceladas_eventos,
            },

            "por_mes": reservas_por_mes,
        },

        "ingresos": {
            "estimados": round(float(ingresos_estimados), 2),
            "servicios": round(float(total_ingresos_servicios), 2),
            "eventos": round(float(total_ingresos_eventos), 2),
            "moneda": "COP",
            "nota": (
                "Valores estimados de reservas confirmadas. "
                "No representan pagos verificados."
            ),
        },

        "mensajes": {
            "total": total_mensajes,
            "pendientes": mensajes_pendientes,
            "respondidos": mensajes_respondidos,
        },

        "actividad_reciente": actividades_recientes,
    }