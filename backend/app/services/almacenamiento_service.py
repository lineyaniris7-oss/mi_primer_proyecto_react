
import os
from pathlib import Path

import cloudinary
import cloudinary.uploader

from dotenv import load_dotenv
from fastapi import HTTPException, UploadFile


# =====================================================
# CONFIGURACIÓN DE CLOUDINARY
# =====================================================

RUTA_ENV = Path(__file__).resolve().parents[2] / ".env"

load_dotenv(RUTA_ENV, override=True)

CLOUDINARY_CLOUD_NAME = os.getenv(
    "CLOUDINARY_CLOUD_NAME", ""
).strip()

CLOUDINARY_API_KEY = os.getenv(
    "CLOUDINARY_API_KEY", ""
).strip()

CLOUDINARY_API_SECRET = os.getenv(
    "CLOUDINARY_API_SECRET", ""
).strip()


if not all([
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
]):
    raise RuntimeError(
        "Faltan las credenciales de Cloudinary en backend/.env"
    )


cloudinary.config(
    cloud_name=CLOUDINARY_CLOUD_NAME,
    api_key=CLOUDINARY_API_KEY,
    api_secret=CLOUDINARY_API_SECRET,
    secure=True,
)


# =====================================================
# FUNCIÓN INTERNA PARA SUBIR IMÁGENES
# =====================================================

async def _subir_imagen(
    archivo: UploadFile,
    carpeta: str,
) -> str:

    tipos_permitidos = {
        "image/jpeg",
        "image/png",
        "image/webp",
    }

    try:
        if archivo.content_type not in tipos_permitidos:
            raise HTTPException(
                status_code=415,
                detail="Solo se permiten imágenes JPG, PNG o WEBP."
            )

        contenido = await archivo.read()

        if not contenido:
            raise HTTPException(
                status_code=400,
                detail="El archivo está vacío."
            )

        if len(contenido) > 5 * 1024 * 1024:
            raise HTTPException(
                status_code=413,
                detail="La imagen no puede superar los 5 MB."
            )

        resultado = cloudinary.uploader.upload(
            contenido,
            folder=carpeta,
            resource_type="image",
        )

        url = resultado.get("secure_url")

        if not url:
            raise Exception(
                "Cloudinary no devolvió una URL segura."
            )

        print(f"Imagen subida correctamente a {carpeta}.")

        return url

    except HTTPException:
        raise

    except Exception as error:
        print(
            f"ERROR AL SUBIR IMAGEN A CLOUDINARY: {error!r}"
        )

        raise HTTPException(
            status_code=500,
            detail="No fue posible subir la imagen. Revisa el servidor."
        )

    finally:
        await archivo.close()


# =====================================================
# SUBIR IMÁGENES DE EVENTOS
# =====================================================

async def subir_imagen_evento(archivo: UploadFile) -> str:
    return await _subir_imagen(
        archivo,
        "turismo_colombia/eventos",
    )


# =====================================================
# SUBIR IMÁGENES DE SERVICIOS
# =====================================================

async def subir_imagen_servicio(archivo: UploadFile) -> str:
    return await _subir_imagen(
        archivo,
        "turismo_colombia/servicios",
    )
