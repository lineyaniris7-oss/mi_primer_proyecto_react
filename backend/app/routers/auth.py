
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.models.modelos import Usuario
from app.schemas.auth import LoginIn, RegistroIn, RegistroOut, TokenOut, UsuarioOut
from app.services import auth_service
from app.services.seguridad import obtener_usuario_actual


router = APIRouter(prefix="/auth", tags=["Autenticación"])


# REGISTRO
@router.post(
    "/registro",
    response_model=RegistroOut,
    status_code=status.HTTP_201_CREATED
)
def registro(datos: RegistroIn, db: Session = Depends(get_db)):
    return auth_service.registrar_cliente(db, datos)


# INICIAR SESIÓN
@router.post("/login", response_model=TokenOut)
def login(datos: LoginIn, db: Session = Depends(get_db)):
    return auth_service.iniciar_sesion(db, datos)


# OBTENER DATOS DEL USUARIO AUTENTICADO
@router.get("/me", response_model=UsuarioOut)
def obtener_datos_usuario(
    usuario: Usuario = Depends(obtener_usuario_actual)
):
    nombre = usuario.cliente.nombre if usuario.cliente else usuario.correo

    return {
        "id": usuario.id,
        "correo": usuario.correo,
        "nombre": nombre,
        "rol": usuario.rol.nombre
    }


# CONSULTAR PERMISOS DEL USUARIO
@router.get("/mis-permisos")
def obtener_mis_permisos(
    usuario: Usuario = Depends(obtener_usuario_actual)
):
    permisos = [
        {
            "modulo": permiso.modulo,
            "accion": permiso.accion
        }
        for permiso in usuario.rol.permisos
    ]

    return {
        "usuario": usuario.correo,
        "rol": usuario.rol.nombre,
        "permisos": permisos
    }
