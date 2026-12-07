
from datetime import date

from sqlalchemy.orm import Session, joinedload

from app.models.modelos import (
    Evento,
    MensajeContacto,
    Reserva,
    ReservaEvento,
    Servicio,
    Usuario,
)
from app.services.seguridad import tiene_permiso


def _contar_estados(registros):
    return {
        "total": len(registros),
        "pendientes": sum(
            1 for registro in registros
            if registro.estado == "pendiente"
        ),
        "confirmadas": sum(
            1 for registro in registros
            if registro.estado == "confirmada"
        ),
        "canceladas": sum(
            1 for registro in registros
            if registro.estado == "cancelada"
        ),
    }


def obtener_estadisticas_dashboard_empleado(
    db: Session,
    usuario: Usuario
):
    hoy = date.today()

    permisos = {
        "servicios_leer": tiene_permiso(
            usuario, "servicios", "leer"
        ),
        "eventos_leer": tiene_permiso(
            usuario, "eventos", "leer"
        ),
        "reservas_leer": tiene_permiso(
            usuario, "reservas", "leer"
        ),
        "reservas_eventos_leer": tiene_permiso(
            usuario, "reservas_eventos", "leer"
        ),
        "mensajes_responder": tiene_permiso(
            usuario, "mensajes", "responder"
        ),
    }

    resultado = {
        "empleado": {
            "nombre": usuario.nombre,
            "apellido": usuario.apellido,
        },
        "permisos": permisos,
        "servicios": None,
        "eventos": None,
        "reservas_servicios": None,
        "reservas_eventos": None,
        "mensajes": None,
    }

    # SERVICIOS
    if permisos["servicios_leer"]:
        servicios = db.query(Servicio).all()

        resultado["servicios"] = {
            "total": len(servicios),
            "activos": sum(
                1 for servicio in servicios if servicio.activo
            ),
            "inactivos": sum(
                1 for servicio in servicios if not servicio.activo
            ),
        }

    # EVENTOS PROPIOS DEL EMPLEADO
    if permisos["eventos_leer"]:
        eventos = (
            db.query(Evento)
            .filter(
                Evento.creador_id == usuario.id,
                Evento.activo.is_(True)
            )
            .order_by(Evento.fecha.asc())
            .all()
        )

        proximos = [
            {
                "id": evento.id,
                "nombre": evento.nombre,
                "fecha": evento.fecha,
                "precio": evento.precio,
                "aprobado": evento.aprobado,
            }
            for evento in eventos
            if evento.fecha and evento.fecha >= hoy
        ]

        resultado["eventos"] = {
            "total": len(eventos),
            "aprobados": sum(
                1 for evento in eventos if evento.aprobado
            ),
            "pendientes_aprobacion": sum(
                1 for evento in eventos if not evento.aprobado
            ),
            "proximos": proximos[:5],
        }

    # RESERVAS DE SERVICIOS
    if permisos["reservas_leer"]:
        reservas = (
            db.query(Reserva)
            .options(joinedload(Reserva.servicio))
            .order_by(Reserva.id.desc())
            .all()
        )

        proximas = [
            {
                "id": reserva.id,
                "servicio": (
                    reserva.servicio.nombre
                    if reserva.servicio
                    else "Servicio no disponible"
                ),
                "fecha": reserva.fecha_reserva,
                "personas": reserva.personas,
                "estado": reserva.estado,
            }
            for reserva in reservas
            if reserva.estado in ("pendiente", "confirmada")
            and reserva.fecha_reserva
            and reserva.fecha_reserva >= hoy
        ]

        resultado["reservas_servicios"] = {
            **_contar_estados(reservas),
            "proximas": proximas[:5],
        }

    # RESERVAS DE EVENTOS
    if permisos["reservas_eventos_leer"]:
        reservas_eventos = (
            db.query(ReservaEvento)
            .options(joinedload(ReservaEvento.evento))
            .order_by(ReservaEvento.id.desc())
            .all()
        )

        proximas = [
            {
                "id": reserva.id,
                "evento": (
                    reserva.evento.nombre
                    if reserva.evento
                    else "Evento no disponible"
                ),
                "fecha": (
                    reserva.evento.fecha
                    if reserva.evento
                    else None
                ),
                "personas": reserva.personas,
                "estado": reserva.estado,
            }
            for reserva in reservas_eventos
            if reserva.estado in ("pendiente", "confirmada")
            and reserva.evento
            and reserva.evento.fecha
            and reserva.evento.fecha >= hoy
        ]

        resultado["reservas_eventos"] = {
            **_contar_estados(reservas_eventos),
            "proximas": proximas[:5],
        }

    # MENSAJES
    if permisos["mensajes_responder"]:
        mensajes = (
            db.query(MensajeContacto)
            .order_by(MensajeContacto.creado_en.desc())
            .all()
        )

        resultado["mensajes"] = {
            "total": len(mensajes),
            "pendientes": sum(
                1 for mensaje in mensajes
                if mensaje.estado == "pendiente"
            ),
            "respondidos": sum(
                1 for mensaje in mensajes
                if mensaje.estado == "respondido"
            ),
        }

    return resultado
