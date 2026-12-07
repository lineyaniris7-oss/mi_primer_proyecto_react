
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.models.modelos import Usuario
from app.schemas.chatbot import (
    ChatbotPregunta,
    ChatbotRespuesta,
)
from app.services.chatbot_service import procesar_pregunta
from app.services.seguridad import obtener_usuario_actual


router = APIRouter(
    prefix="/chatbot",
    tags=["Chatbot"],
)


# ==========================================
# ENVIAR PREGUNTA AL CHATBOT
# ==========================================

@router.post(
    "/preguntar",
    response_model=ChatbotRespuesta,
)
def preguntar_chatbot(
    datos: ChatbotPregunta,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual),
):
    return procesar_pregunta(
        db=db,
        usuario=usuario,
        pregunta=datos.pregunta,
    )
