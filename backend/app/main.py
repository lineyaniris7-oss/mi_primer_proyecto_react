
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import (
    auth,
    servicios,
    reservas,
    empleados,
)


# Crear aplicación
app = FastAPI(
    title="API Turismo Colombia",
    description="API para la gestión de servicios y reservas turísticas.",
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
app.include_router(empleados.router)


# Ruta principal
@app.get("/")
def raiz():
    return {
        "mensaje": "API funcionando correctamente",
    }
