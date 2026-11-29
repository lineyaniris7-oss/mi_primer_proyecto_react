
import hashlib
import os
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.modelos import TokenRecuperacion, Usuario
from app.schemas.auth import RestablecerContrasenaIn
from app.services.correo_service import enviar_correo_recuperacion
from app.services.seguridad import hashear_password


TIEMPO_EXPIRACION_MINUTOS = 20


def generar_token() -> str:
    return secrets.token_urlsafe(32)


def hashear_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def crear_solicitud_recuperacion(
    db: Session,
    usuario: Usuario,
) -> str:
    ahora = datetime.now(timezone.utc)

    frontend_url = os.getenv("FRONTEND_URL")

    if not frontend_url:
        raise HTTPException(
            status_code=500,
            detail="No está configurada la dirección del frontend.",
        )

    # Invalidar solicitudes anteriores del usuario.
    db.query(TokenRecuperacion).filter(
        TokenRecuperacion.usuario_id == usuario.id,
        TokenRecuperacion.usado_en.is_(None),
    ).update(
        {"usado_en": ahora},
        synchronize_session=False,
    )

    token = generar_token()

    registro = TokenRecuperacion(
        usuario_id=usuario.id,
        token_hash=hashear_token(token),
        expira_en=ahora + timedelta(
            minutes=TIEMPO_EXPIRACION_MINUTOS
        ),
    )

    try:
        db.add(registro)
        db.commit()

    except Exception:
        db.rollback()
        raise

    enlace = (
        f"{frontend_url.rstrip('/')}"
        f"/recuperar-contrasena?token={token}"
    )

    # Enviar el enlace al correo del usuario.
    enviar_correo_recuperacion(
        destinatario=usuario.correo,
        enlace=enlace,
    )

    return "Solicitud procesada."


def restablecer_contrasena(
    db: Session,
    datos: RestablecerContrasenaIn,
) -> dict:
    ahora = datetime.now(timezone.utc)
    token_hash = hashear_token(datos.token)

    registro = db.query(TokenRecuperacion).filter(
        TokenRecuperacion.token_hash == token_hash,
        TokenRecuperacion.usado_en.is_(None),
        TokenRecuperacion.expira_en > ahora,
    ).first()

    if not registro:
        raise HTTPException(
            status_code=400,
            detail="El enlace de recuperación no es válido o ha vencido.",
        )

    usuario = db.query(Usuario).filter(
        Usuario.id == registro.usuario_id,
        Usuario.activo.is_(True),
    ).first()

    if not usuario:
        raise HTTPException(
            status_code=400,
            detail="El enlace de recuperación no es válido o ha vencido.",
        )

    try:
        usuario.password_hash = hashear_password(
            datos.nueva_contrasena
        )

        registro.usado_en = ahora

        # Invalidar cualquier otro enlace del mismo usuario.
        db.query(TokenRecuperacion).filter(
            TokenRecuperacion.usuario_id == usuario.id,
            TokenRecuperacion.id != registro.id,
            TokenRecuperacion.usado_en.is_(None),
        ).update(
            {"usado_en": ahora},
            synchronize_session=False,
        )

        db.commit()

    except Exception:
        db.rollback()
        raise

    return {
        "mensaje": "La contraseña se restableció correctamente."
    }
