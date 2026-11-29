
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.modelos import (
    Usuario,
    Rol,
    Cliente,
    Reserva,
    ReservaEvento,
)


ROLES_VALIDOS = ["Cliente", "Empleado", "Administrador"]


# CONSULTAR TODOS LOS USUARIOS
def listar_usuarios(db: Session) -> list[dict]:
    usuarios = (
        db.query(Usuario)
        .order_by(Usuario.id.desc())
        .all()
    )

    resultado = []

    for usuario in usuarios:
        nombre = None

        if usuario.cliente:
            nombre = (
                f"{usuario.cliente.nombre} "
                f"{usuario.cliente.apellido}"
            )

        resultado.append({
            "id": usuario.id,
            "correo": usuario.correo,
            "rol": usuario.rol.nombre,
            "activo": usuario.activo,
            "creado_en": usuario.creado_en,
            "nombre": nombre,
        })

    return resultado


# CONTAR ADMINISTRADORES ACTIVOS
def contar_administradores_activos(db: Session) -> int:
    return (
        db.query(Usuario)
        .join(Rol)
        .filter(
            Rol.nombre == "Administrador",
            Rol.activo.is_(True),
            Usuario.activo.is_(True),
        )
        .count()
    )


# ACTIVAR O DESACTIVAR UN USUARIO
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

    # Evitar desactivar la propia cuenta
    if usuario.id == usuario_actual.id and not activo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes desactivar tu propia cuenta."
        )

    # Proteger al último administrador activo
    if (
        usuario.rol.nombre == "Administrador"
        and usuario.activo
        and not activo
    ):
        if contar_administradores_activos(db) <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No puedes desactivar al último administrador activo."
            )

    usuario.activo = activo

    db.commit()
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



# CAMBIAR EL ROL DE UN USUARIO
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

    if nuevo_rol not in ROLES_VALIDOS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El rol seleccionado no es válido."
        )

    # No permitir cambiar el propio rol
    if usuario.id == usuario_actual.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes cambiar tu propio rol."
        )

    rol = (
        db.query(Rol)
        .filter(
            Rol.nombre == nuevo_rol,
            Rol.activo.is_(True),
        )
        .first()
    )

    if not rol:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El rol no existe o no está activo."
        )

    # Proteger al último administrador activo
    if (
        usuario.rol.nombre == "Administrador"
        and nuevo_rol != "Administrador"
        and usuario.activo
    ):
        if contar_administradores_activos(db) <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No puedes quitar el rol al último administrador activo."
            )

    # Actualizar el rol sin eliminar el perfil de cliente
    usuario.rol_id = rol.id

    db.commit()
    db.refresh(usuario)

    return {
        "mensaje": "Rol actualizado correctamente.",
        "id": usuario.id,
        "correo": usuario.correo,
        "rol": rol.nombre,
    }


# ELIMINAR UNA CUENTA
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

    # Evitar eliminar la propia cuenta
    if usuario.id == usuario_actual.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes eliminar tu propia cuenta."
        )

    # Proteger al último administrador activo
    if (
        usuario.rol.nombre == "Administrador"
        and usuario.activo
    ):
        if contar_administradores_activos(db) <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No puedes eliminar al último administrador activo."
            )

    cliente = usuario.cliente

    if cliente:
        # Comprobar reservas de servicios
        tiene_reservas = (
            db.query(Reserva)
            .filter(Reserva.cliente_id == cliente.id)
            .first()
        )

        # Comprobar reservas de eventos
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

        # Eliminar primero el perfil del cliente
        db.delete(cliente)

    # Eliminar la cuenta
    db.delete(usuario)

    db.commit()

    return {
        "mensaje": "Usuario eliminado correctamente.",
        "id": usuario_id,
    }
