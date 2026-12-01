
import os
import smtplib
from email.message import EmailMessage

from fastapi import HTTPException


def enviar_correo_recuperacion(
    destinatario: str,
    enlace: str,
) -> None:
    servidor = os.getenv("GMAIL_SMTP_SERVER", "smtp.gmail.com")
    puerto = int(os.getenv("GMAIL_SMTP_PORT", "587"))
    usuario = os.getenv("GMAIL_SMTP_USER")
    clave = os.getenv("GMAIL_SMTP_PASSWORD")
    remitente = os.getenv("GMAIL_SENDER_EMAIL")

    if not all([servidor, usuario, clave, remitente]):
        raise HTTPException(
            status_code=500,
            detail="La configuración del servicio de correo está incompleta.",
        )

    mensaje = EmailMessage()
    mensaje["Subject"] = "Recuperación de contraseña - Azyra Colombia"
    mensaje["From"] = remitente
    mensaje["To"] = destinatario

    mensaje.set_content(
        f"""Hola:

Recibimos una solicitud para restablecer tu contraseña de Azyra Colombia.

Abre el siguiente enlace para crear una nueva contraseña:

{enlace}

Este enlace vence en 20 minutos y solo puede utilizarse una vez.

Si no solicitaste este cambio, puedes ignorar este correo.

Equipo Azyra Colombia.
"""
    )

    try:
        with smtplib.SMTP(servidor, puerto, timeout=20) as smtp:
            smtp.ehlo()
            smtp.starttls()
            smtp.ehlo()
            smtp.login(usuario, clave)
            smtp.send_message(mensaje)

    except (smtplib.SMTPException, OSError) as error:
        print(
            f"Error SMTP al enviar recuperación: "
            f"{type(error).__name__}: {error}"
        )
        raise HTTPException(
            status_code=502,
            detail="No fue posible enviar el correo de recuperación.",
        )
