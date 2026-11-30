
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.models.modelos import Usuario
from app.schemas.auth import (
    ActualizarDatosIn,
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


router = APIRouter(
    prefix="/auth",
    tags=["Autenticación"]
)


@router.post(
    "/registro",
    response_model=RegistroOut,
    status_code=status.HTTP_201_CREATED
)
def registro(
    datos: RegistroIn,
    db: Session = Depends(get_db)
):
    return auth_service.registrar_cliente(db, datos)


@router.post(
    "/login",
    response_model=TokenOut
)
def login(
    datos: LoginIn,
    db: Session = Depends(get_db)
):
    return auth_service.iniciar_sesion(db, datos)


@router.get(
    "/me",
    response_model=UsuarioOut
)
def obtener_datos_usuario(
    usuario: Usuario = Depends(obtener_usuario_actual)
):
    if usuario.rol.nombre == "Cliente" and usuario.cliente:
        nombre = usuario.cliente.nombre
        apellido = usuario.cliente.apellido
    else:
        nombre = usuario.nombre or "Usuario"
        apellido = usuario.apellido or ""

    nombre_completo = f"{nombre} {apellido}".strip()

    return {
        "id": usuario.id,
        "correo": usuario.correo,
        "nombre": nombre,
        "apellido": apellido,
        "nombre_completo": nombre_completo,
        "rol": usuario.rol.nombre,
    }


@router.put(
    "/me",
    status_code=status.HTTP_200_OK
)
def actualizar_datos_usuario(
    datos: ActualizarDatosIn,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual)
):
    return auth_service.actualizar_datos_usuario(
        db,
        usuario,
        datos
    )


@router.post("/solicitar-recuperacion")
def solicitar_recuperacion(
    datos: SolicitarRecuperacionIn,
    db: Session = Depends(get_db)
):
    usuario = (
        db.query(Usuario)
        .filter(
            Usuario.correo == datos.correo,
            Usuario.activo.is_(True)
        )
        .first()
    )

    if usuario:
        recuperacion_service.crear_solicitud_recuperacion(
            db,
            usuario
        )

    return {
        "mensaje": (
            "Si el correo está registrado, recibirás "
            "instrucciones para recuperar tu contraseña."
        )
    }


@router.post("/restablecer-contrasena")
def restablecer_contrasena(
    datos: RestablecerContrasenaIn,
    db: Session = Depends(get_db)
):
    return recuperacion_service.restablecer_contrasena(
        db,
        datos
    )


@router.get("/mis-permisos")
def obtener_mis_permisos(
    usuario: Usuario = Depends(obtener_usuario_actual)
):
    pass
