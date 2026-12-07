
from pydantic import BaseModel, Field, ConfigDict


# ==========================================
# PREGUNTA DEL USUARIO
# ==========================================

class ChatbotPregunta(BaseModel):
    pregunta: str = Field(
        min_length=2,
        max_length=1000,
    )

    model_config = ConfigDict(
        str_strip_whitespace=True
    )


# ==========================================
# RESPUESTA DEL CHATBOT
# ==========================================

class ChatbotRespuesta(BaseModel):
    respuesta: str
