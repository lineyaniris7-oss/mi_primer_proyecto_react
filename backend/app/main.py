
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import (
    auth,
    servicios,
    reservas,
    empleados,
    usuarios,
    configuracion_flota,
    eventos,
    reservas_eventos,
)


# Crear aplicación
app = FastAPI(
    title="API Turismo de Antioquia",
    description="API para la gestión de servicios, eventos y reservas turísticas.",
    version="1.0.0",
)


# Configuración de comunicación con React
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Registrar rutas
app.include_router(auth.router)
app.include_router(servicios.router)
app.include_router(reservas.router)
app.include_router(eventos.router)
app.include_router(reservas_eventos.router)
app.include_router(empleados.router)
app.include_router(usuarios.router)
app.include_router(configuracion_flota.router)


# Ruta principal
@app.get("/")
def raiz():
    return {
        "mensaje": "API funcionando correctamente",
    }
