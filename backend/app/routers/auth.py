
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.models.modelos import Usuario
from app.schemas.auth import (
    LoginIn,
    RegistroIn,
    RegistroOut,
    TokenOut,
    UsuarioOut,
    SolicitarRecuperacionIn,
    RestablecerContrasenaIn,
)
from app.services import auth_service, recuperacion_service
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


# SOLICITAR RECUPERACIÓN DE CONTRASEÑA
@router.post("/solicitar-recuperacion")
def solicitar_recuperacion(
    datos: SolicitarRecuperacionIn,
    db: Session = Depends(get_db)
):
    usuario = db.query(Usuario).filter(
        Usuario.correo == datos.correo,
        Usuario.activo.is_(True)
    ).first()

    # COMPROBACIÓN TEMPORAL
    print(
        "¿USUARIO ENCONTRADO PARA RECUPERACIÓN?:",
        bool(usuario)
    )

    # Respuesta genérica para no revelar si el correo está registrado.
    if usuario:
        recuperacion_service.crear_solicitud_recuperacion(
            db,
            usuario
        )

    return {
        "mensaje": (
            "Si el correo está registrado, "
            "recibirás instrucciones para recuperar tu contraseña."
        )
    }


# RESTABLECER CONTRASEÑA
@router.post("/restablecer-contrasena")
def restablecer_contrasena(
    datos: RestablecerContrasenaIn,
    db: Session = Depends(get_db)
):
    return recuperacion_service.restablecer_contrasena(
        db,
        datos
    )


# OBTENER DATOS DEL USUARIO AUTENTICADO
@router.get("/me", response_model=UsuarioOut)
def obtener_datos_usuario(
    usuario: Usuario = Depends(obtener_usuario_actual)
):
    if usuario.rol.nombre == "Cliente" and usuario.cliente:
        nombre_completo = (
            f"{usuario.cliente.nombre} {usuario.cliente.apellido}"
        ).strip()

    else:
        nombre_completo = (
            f"{usuario.nombre or ''} {usuario.apellido or ''}"
        ).strip()

    if not nombre_completo:
        nombre_completo = "Usuario"

    return {
        "id": usuario.id,
        "correo": usuario.correo,
        "nombre": nombre_completo,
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
