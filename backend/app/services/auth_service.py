
from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.modelos import Cliente, Rol, Usuario
from app.schemas.auth import (
    ActualizarDatosIn,
    LoginIn,
    RegistroIn,
)
from app.services.seguridad import (
    crear_token,
    hashear_password,
    verificar_password,
)


def registrar_cliente(db: Session, datos: RegistroIn) -> dict:
    correo = datos.correo.strip().lower()

    usuario_existente = (
        db.query(Usuario)
        .filter(Usuario.correo == correo)
        .first()
    )

    if usuario_existente:
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            "Ya existe una cuenta con ese correo."
        )

    cliente_existente = (
        db.query(Cliente)
        .filter(
            Cliente.numero_documento == datos.numero_documento
        )
        .first()
    )

    if cliente_existente:
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            "Ya existe una cuenta con ese documento."
        )

    rol = (
        db.query(Rol)
        .filter(
            Rol.nombre == "Cliente",
            Rol.activo.is_(True)
        )
        .first()
    )

    if not rol:
        raise HTTPException(
            status.HTTP_500_INTERNAL_SERVER_ERROR,
            "El rol Cliente no existe o está inactivo."
        )

    usuario = Usuario(
        correo=correo,
        password_hash=hashear_password(datos.contrasena),
        rol_id=rol.id,
    )

    usuario.cliente = Cliente(
        nombre=datos.nombre,
        apellido=datos.apellido,
        tipo_documento=datos.tipo_documento,
        numero_documento=datos.numero_documento,
        direccion=datos.direccion.strip(),
        telefono=datos.telefono,
    )

    db.add(usuario)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            "El correo o el documento ya están registrados."
        )

    db.refresh(usuario)

    return {
        "id": usuario.id,
        "correo": usuario.correo,
        "rol": rol.nombre,
        "mensaje": "Cuenta creada correctamente.",
    }


def iniciar_sesion(db: Session, datos: LoginIn) -> dict:
    correo = datos.correo.strip().lower()

    usuario = (
        db.query(Usuario)
        .filter(Usuario.correo == correo)
        .first()
    )

    if (
        not usuario
        or not usuario.activo
        or not usuario.rol
        or not usuario.rol.activo
        or not verificar_password(
            datos.contrasena,
            usuario.password_hash
        )
    ):
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED,
            "Correo o contraseña incorrectos."
        )

    nombre = (
        usuario.cliente.nombre
        if usuario.cliente
        else usuario.correo
    )

    return {
        "access_token": crear_token(
            usuario.id,
            usuario.rol.nombre
        ),
        "token_type": "bearer",
        "usuario": {
            "id": usuario.id,
            "correo": usuario.correo,
            "nombre": nombre,
            "rol": usuario.rol.nombre,
        },
    }


def actualizar_datos_usuario(
    db: Session,
    usuario: Usuario,
    datos: ActualizarDatosIn
) -> dict:
    correo = datos.correo.strip().lower()

    usuario_existente = (
        db.query(Usuario)
        .filter(
            Usuario.correo == correo,
            Usuario.id != usuario.id
        )
        .first()
    )

    if usuario_existente:
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            "Ese correo ya está registrado por otra cuenta."
        )

    if not usuario.cliente:
        raise HTTPException(
            status.HTTP_403_FORBIDDEN,
            "No tienes permiso para modificar estos datos."
        )

    usuario.nombre = datos.nombre
    usuario.apellido = datos.apellido
    usuario.correo = correo

    usuario.cliente.nombre = datos.nombre
    usuario.cliente.apellido = datos.apellido

    try:
        db.commit()
        db.refresh(usuario)
        db.refresh(usuario.cliente)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            "No fue posible actualizar los datos. Verifica que el correo no esté registrado."
        )

    return {
        "id": usuario.id,
        "nombre": usuario.cliente.nombre,
        "apellido": usuario.cliente.apellido,
        "nombre_completo": (
            f"{usuario.cliente.nombre} {usuario.cliente.apellido}"
        ),
        "correo": usuario.correo,
        "rol": usuario.rol.nombre,
    }
