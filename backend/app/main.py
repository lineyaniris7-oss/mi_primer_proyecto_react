
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.conexion import Base, engine
from app.models import modelos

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
)


# CREAR LAS TABLAS QUE TODAVÍA NO EXISTEN
Base.metadata.create_all(bind=engine)


# CREAR APLICACIÓN
app = FastAPI(
    title="API Turismo de Antioquia",
    description="API para la gestión de servicios, eventos, reservas y mensajes turísticos.",
    version="1.0.0",
)


# CONFIGURACIÓN DE COMUNICACIÓN CON REACT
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


# REGISTRAR RUTAS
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


# RUTA PRINCIPAL
@app.get("/")
def raiz():
    return {
        "mensaje": "API funcionando correctamente",
    }
