
import os
import smtplib
from email.message import EmailMessage

from fastapi import HTTPException


def enviar_correo_recuperacion(
    destinatario: str,
    enlace: str,
) -> None:
    servidor = os.getenv("BREVO_SMTP_SERVER")
    puerto = int(os.getenv("BREVO_SMTP_PORT", "587"))
    usuario = os.getenv("BREVO_SMTP_USER")
    clave = os.getenv("BREVO_SMTP_PASSWORD")
    remitente = os.getenv("BREVO_SENDER_EMAIL")

    if not all([servidor, usuario, clave, remitente]):
        raise HTTPException(
            status_code=500,
            detail="La configuración del servicio de correo está incompleta.",
        )

    mensaje = EmailMessage()
    mensaje["Subject"] = "Recuperación de contraseña"
    mensaje["From"] = remitente
    mensaje["To"] = destinatario

    mensaje.set_content(
        f"""Hola:

Recibimos una solicitud para restablecer tu contraseña.

Abre el siguiente enlace para crear una nueva contraseña:

{enlace}

Este enlace vence en 20 minutos y solo puede utilizarse una vez.

Si no solicitaste este cambio, puedes ignorar este correo.
"""
    )

    try:
        with smtplib.SMTP(servidor, puerto, timeout=20) as smtp:
            smtp.starttls()
            smtp.login(usuario, clave)
            smtp.send_message(mensaje)

    except (smtplib.SMTPException, OSError):
        raise HTTPException(
            status_code=502,
            detail="No fue posible enviar el correo de recuperación.",
        )
