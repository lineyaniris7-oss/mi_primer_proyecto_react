
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from sqlalchemy import func

from app.models.modelos import (
    Usuario,
    Rol,
    Cliente,
    Reserva,
    ReservaEvento,
)
from app.services.seguridad import hashear_password


# ==========================================
# FUNCIONES AUXILIARES
# ==========================================

def es_administrador(usuario: Usuario) -> bool:
    return (
        usuario.rol is not None
        and usuario.rol.nombre.strip().casefold() == "administrador"
    )


def es_cliente(rol: Rol) -> bool:
    return rol.nombre.strip().casefold() == "cliente"


def contar_administradores_activos(db: Session) -> int:
    return (
        db.query(Usuario)
        .join(Rol)
        .filter(
            func.lower(Rol.nombre) == "administrador",
            Rol.activo.is_(True),
            Usuario.activo.is_(True),
        )
        .count()
    )


def guardar_cambios(db: Session, mensaje: str):
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=mensaje,
        )
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Ocurrió un error al guardar los cambios.",
        )


# ==========================================
# CONSULTAR TODOS LOS USUARIOS
# ==========================================

def listar_usuarios(db: Session) -> list[dict]:

    usuarios = (
        db.query(Usuario)
        .order_by(Usuario.id.desc())
        .all()
    )

    resultado = []

    for usuario in usuarios:

        nombre = usuario.nombre or ""

        if usuario.apellido:
            nombre = f"{nombre} {usuario.apellido}".strip()

        resultado.append({
            "id": usuario.id,
            "correo": usuario.correo,
            "rol": usuario.rol.nombre if usuario.rol else None,
            "activo": usuario.activo,
            "creado_en": usuario.creado_en,
            "nombre": nombre,
        })

    return resultado


# ==========================================
# CREAR USUARIO DESDE EL PANEL ADMINISTRATIVO
# ==========================================

def crear_usuario_admin(db: Session, datos) -> dict:

    correo = str(datos.correo).strip().lower()

    usuario_existente = (
        db.query(Usuario)
        .filter(func.lower(Usuario.correo) == correo)
        .first()
    )

    if usuario_existente:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe una cuenta registrada con ese correo."
        )

    rol = (
        db.query(Rol)
        .filter(
            func.lower(Rol.nombre) == datos.rol.strip().lower(),
            Rol.activo.is_(True),
        )
        .first()
    )

    if not rol:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El rol no existe o no está activo."
        )

    datos_cliente = None

    if es_cliente(rol):

        campos_cliente = {
            "tipo_documento": datos.tipo_documento,
            "numero_documento": datos.numero_documento,
            "direccion": datos.direccion,
            "telefono": datos.telefono,
        }

        if any(
            not valor or not str(valor).strip()
            for valor in campos_cliente.values()
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Para crear un Cliente debes completar "
                    "tipo de documento, número de documento, "
                    "dirección y teléfono."
                )
            )

        numero_documento = datos.numero_documento.strip()

        documento_existente = (
            db.query(Cliente)
            .filter(
                Cliente.numero_documento == numero_documento
            )
            .first()
        )

        if documento_existente:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El número de documento ya está registrado."
            )

        datos_cliente = {
            "tipo_documento": datos.tipo_documento.strip(),
            "numero_documento": numero_documento,
            "direccion": datos.direccion.strip(),
            "telefono": datos.telefono.strip(),
        }

    usuario = Usuario(
        nombre=datos.nombre.strip(),
        apellido=datos.apellido.strip(),
        correo=correo,
        password_hash=hashear_password(datos.password),
        rol_id=rol.id,
        activo=True,
    )

    try:
        db.add(usuario)
        db.flush()

        if datos_cliente:
            cliente = Cliente(
                usuario_id=usuario.id,
                nombre=datos.nombre.strip(),
                apellido=datos.apellido.strip(),
                tipo_documento=datos_cliente["tipo_documento"],
                numero_documento=datos_cliente["numero_documento"],
                direccion=datos_cliente["direccion"],
                telefono=datos_cliente["telefono"],
                activo=True,
            )

            db.add(cliente)

        db.commit()
        db.refresh(usuario)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "No fue posible crear el usuario. "
                "Verifica que el correo y el documento no estén registrados."
            )
        )

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Ocurrió un error al crear el usuario."
        )

    return {
        "mensaje": "Usuario creado correctamente.",
        "id": usuario.id,
        "nombre": usuario.nombre,
        "apellido": usuario.apellido,
        "correo": usuario.correo,
        "rol": rol.nombre,
        "activo": usuario.activo,
    }


# ==========================================
# ACTIVAR O DESACTIVAR UN USUARIO
# ==========================================

def actualizar_estado_usuario(
    db: Session,
    usuario_id: int,
    activo: bool,
    usuario_actual: Usuario,
) -> dict:

    usuario = (
        db.query(Usuario)
        .filter(Usuario.id == usuario_id)
        .first()
    )

    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El usuario no existe."
        )

    if usuario.id == usuario_actual.id and not activo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes desactivar tu propia cuenta."
        )

    if (
        es_administrador(usuario)
        and usuario.activo
        and not activo
        and contar_administradores_activos(db) <= 1
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes desactivar al último administrador activo."
        )

    usuario.activo = activo

    guardar_cambios(
        db,
        "No fue posible actualizar el estado del usuario."
    )

    db.refresh(usuario)

    return {
        "mensaje": (
            "Usuario activado correctamente."
            if activo
            else "Usuario desactivado correctamente."
        ),
        "id": usuario.id,
        "correo": usuario.correo,
        "activo": usuario.activo,
    }


# ==========================================
# CAMBIAR EL ROL DE UN USUARIO
# ==========================================

def cambiar_rol_usuario(
    db: Session,
    usuario_id: int,
    nuevo_rol: str,
    usuario_actual: Usuario,
) -> dict:

    usuario = (
        db.query(Usuario)
        .filter(Usuario.id == usuario_id)
        .first()
    )

    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El usuario no existe."
        )

    if usuario.id == usuario_actual.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes cambiar tu propio rol."
        )

    rol = (
        db.query(Rol)
        .filter(
            func.lower(Rol.nombre) == nuevo_rol.strip().lower(),
            Rol.activo.is_(True),
        )
        .first()
    )

    if not rol:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El rol no existe o no está activo."
        )

    if usuario.rol_id == rol.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El usuario ya tiene asignado ese rol."
        )

    if es_cliente(rol) and not usuario.cliente:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "No puedes asignar el rol Cliente a una cuenta "
                "sin perfil de cliente. Debes completar sus datos "
                "de cliente primero."
            )
        )

    if (
        es_administrador(usuario)
        and rol.nombre.strip().casefold() != "administrador"
        and usuario.activo
        and contar_administradores_activos(db) <= 1
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "No puedes quitar el rol al último "
                "administrador activo."
            )
        )

    usuario.rol_id = rol.id

    guardar_cambios(
        db,
        "No fue posible actualizar el rol del usuario."
    )

    db.refresh(usuario)

    return {
        "mensaje": "Rol actualizado correctamente.",
        "id": usuario.id,
        "correo": usuario.correo,
        "rol": rol.nombre,
    }


# ==========================================
# ELIMINAR UNA CUENTA
# ==========================================

def eliminar_usuario(
    db: Session,
    usuario_id: int,
    usuario_actual: Usuario,
) -> dict:

    usuario = (
        db.query(Usuario)
        .filter(Usuario.id == usuario_id)
        .first()
    )

    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El usuario no existe."
        )

    if usuario.id == usuario_actual.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes eliminar tu propia cuenta."
        )

    if (
        es_administrador(usuario)
        and usuario.activo
        and contar_administradores_activos(db) <= 1
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "No puedes eliminar al último "
                "administrador activo."
            )
        )

    cliente = usuario.cliente

    if cliente:

        tiene_reservas = (
            db.query(Reserva)
            .filter(Reserva.cliente_id == cliente.id)
            .first()
        )

        tiene_reservas_eventos = (
            db.query(ReservaEvento)
            .filter(ReservaEvento.cliente_id == cliente.id)
            .first()
        )

        if tiene_reservas or tiene_reservas_eventos:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "No se puede eliminar esta cuenta porque "
                    "el cliente tiene reservas asociadas. "
                    "Puedes desactivar la cuenta."
                )
            )

    try:
        if cliente:
            db.delete(cliente)

        db.delete(usuario)
        db.commit()

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "No se puede eliminar el usuario porque "
                "tiene información relacionada."
            )
        )

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Ocurrió un error al eliminar el usuario."
        )

    return {
        "mensaje": "Usuario eliminado correctamente.",
        "id": usuario_id,
    }
