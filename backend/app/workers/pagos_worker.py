
import logging
import os
from datetime import datetime
from threading import Event

from app.database.conexion import SessionLocal
from app.models.modelos import Pago
from app.services.azyra_pay_service import procesar_pago_programado


# ==========================================
# CONFIGURACIÓN
# ==========================================

INTERVALO_REVISION = 1
TAMANO_LOTE = 20

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
)

logger = logging.getLogger("azyra_pagos_worker")


# ==========================================
# VERIFICAR PROCESADOR
# ==========================================

def procesador_habilitado() -> bool:
    return (
        os.getenv("AZYRA_PAY_SIMULATION_ENABLED", "false")
        .strip()
        .lower()
        == "true"
    )


# ==========================================
# BUSCAR PAGOS LISTOS PARA PROCESAR
# ==========================================

def obtener_pagos_programados() -> list[int]:

    if not procesador_habilitado():
        logger.warning(
            "Azyra Pay está deshabilitado. "
            "No se consultarán pagos."
        )
        return []

    db = SessionLocal()

    try:
        ahora = datetime.now()

        pagos = (
            db.query(Pago.id)
            .filter(
                Pago.estado == "pendiente",
                Pago.resultado_interno.in_([
                    "aprobado",
                    "rechazado",
                ]),
                Pago.resolver_en.isnot(None),
                Pago.resolver_en <= ahora,
                Pago.procesado_en.is_(None),
            )
            .order_by(
                Pago.resolver_en.asc(),
                Pago.id.asc(),
            )
            .limit(TAMANO_LOTE)
            .with_for_update(skip_locked=True)
            .all()
        )

        identificadores = [
            pago.id
            for pago in pagos
        ]

        db.commit()

        return identificadores

    except Exception:
        db.rollback()

        logger.exception(
            "Error al consultar los pagos programados."
        )

        return []

    finally:
        db.close()


# ==========================================
# PROCESAR PAGOS
# ==========================================

def procesar_lote_pagos():

    if not procesador_habilitado():
        return

    pagos_ids = obtener_pagos_programados()

    if not pagos_ids:
        return

    logger.info(
        "Se encontraron %s pagos para procesar.",
        len(pagos_ids),
    )

    for pago_id in pagos_ids:

        if not procesador_habilitado():
            logger.warning(
                "Azyra Pay fue deshabilitado. "
                "Se detuvo el procesamiento del lote."
            )
            break

        db = SessionLocal()

        try:
            resultado = procesar_pago_programado(
                db=db,
                pago_id=pago_id,
            )

            if resultado:
                logger.info(
                    "Pago %s procesado. Estado: %s. Pedido: %s.",
                    pago_id,
                    resultado.get("estado_pago"),
                    resultado.get("estado_pedido"),
                )

        except Exception:
            logger.exception(
                "Error al procesar el pago %s.",
                pago_id,
            )

        finally:
            db.close()


# ==========================================
# EJECUCIÓN CONTROLADA
# ==========================================

def iniciar_trabajador(evento_detencion: Event | None = None):

    if not procesador_habilitado():
        logger.warning(
            "Trabajador no iniciado: "
            "AZYRA_PAY_SIMULATION_ENABLED no está habilitado."
        )
        return

    if evento_detencion is None:
        evento_detencion = Event()

    logger.info("Trabajador de Azyra Pay iniciado.")

    try:
        while not evento_detencion.is_set():

            if not procesador_habilitado():
                logger.warning(
                    "Azyra Pay fue deshabilitado. "
                    "El trabajador se detendrá."
                )
                break

            try:
                procesar_lote_pagos()

            except Exception:
                logger.exception(
                    "Error inesperado en el ciclo del trabajador."
                )

            # Permite detener el trabajador inmediatamente
            # sin esperar a que termine el intervalo.
            evento_detencion.wait(INTERVALO_REVISION)

    finally:
        logger.info("Trabajador de Azyra Pay detenido.")


# ==========================================
# PUNTO DE ENTRADA
# ==========================================

if __name__ == "__main__":
    try:
        iniciar_trabajador()

    except KeyboardInterrupt:
        logger.info("Trabajador detenido manualmente.")
