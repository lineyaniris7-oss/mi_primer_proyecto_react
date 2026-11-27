
import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker


# Cargar el archivo .env ubicado en la carpeta backend
load_dotenv(Path(__file__).resolve().parents[2] / ".env")


# Obtener la URL de conexión
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError(
        "No se encontró DATABASE_URL. Revisa que exista "
        "el archivo .env en la carpeta backend."
    )


# Crear conexión con la base de datos
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=1800,
)


# Crear sesiones
SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
)


# Base para los modelos
Base = declarative_base()


# Entregar una sesión a cada petición
def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
