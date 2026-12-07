
import logging
from contextlib import asynccontextmanager
from threading import Event, Thread

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.conexion import Base, engine
from app.models import modelos
from app.workers.pagos_worker import iniciar_trabajador

from app.routers import (
    auth,
    servicios,
    reservas,
    empleados,
    usuarios,
    configuracion_flota,
    eventos,
    reservas_eventos,
    mensajes,
    roles,
    dashboard,
    dashboard_empleado,
    chatbot,
    carrito,
    pedidos,
)


logger = logging.getLogger("azyra_api")


# ==========================================
# CREAR TABLAS
# ==========================================

Base.metadata.create_all(bind=engine)


# ==========================================
# TRABAJADOR DE AZYRA PAY
# ==========================================

evento_detencion_pagos = Event()
trabajador_pagos = None


@asynccontextmanager
async def ciclo_vida(app: FastAPI):
    global trabajador_pagos

    evento_detencion_pagos.clear()

    trabajador_pagos = Thread(
        target=iniciar_trabajador,
        args=(evento_detencion_pagos,),
        name="azyra-pagos-worker",
        daemon=True,
    )

    trabajador_pagos.start()

    logger.info("API Azyra iniciada.")

    try:
        yield

    finally:
        logger.info("Deteniendo trabajador de Azyra Pay...")

        evento_detencion_pagos.set()

        if trabajador_pagos and trabajador_pagos.is_alive():
            trabajador_pagos.join(timeout=10)

        logger.info("API Azyra detenida.")


# ==========================================
# CREAR APLICACIÓN
# ==========================================

app = FastAPI(
    title="API Turismo de Antioquia",
    description="API para la gestión de servicios, eventos, reservas y mensajes turísticos.",
    version="1.0.0",
    lifespan=ciclo_vida,
)


# ==========================================
# CONFIGURACIÓN CORS
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://azyra-colombia-frontend.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# REGISTRAR RUTAS
# ==========================================

app.include_router(auth.router)
app.include_router(servicios.router)
app.include_router(reservas.router)
app.include_router(eventos.router)
app.include_router(reservas_eventos.router)
app.include_router(empleados.router)
app.include_router(usuarios.router)
app.include_router(configuracion_flota.router)
app.include_router(mensajes.router)
app.include_router(roles.router)
app.include_router(dashboard.router)
app.include_router(dashboard_empleado.router)
app.include_router(chatbot.router)
app.include_router(carrito.router)
app.include_router(pedidos.router)


# ==========================================
# RUTA PRINCIPAL
# ==========================================

@app.get("/")
def raiz():
    return {
        "mensaje": "API funcionando correctamente",
    }
