
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.modelos import Usuario, Permiso, UsuarioPermiso


# Permisos que no se pueden bloquear individualmente
# en las cuentas con rol Administrador.
PERMISOS_ADMIN_PROTEGIDOS = {
    ("usuarios", "crear"),
    ("usuarios", "leer"),
    ("usuarios", "actualizar"),
    ("usuarios", "eliminar"),
    ("roles", "crear"),
    ("roles", "leer"),
    ("roles", "actualizar"),
    ("permisos", "crear"),
    ("permisos", "leer"),
}


# ==========================================
# BUSCAR USUARIO
# ==========================================

def obtener_usuario(db: Session, usuario_id: int):

    usuario = db.query(Usuario).filter(
        Usuario.id == usuario_id
    ).first()

    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El usuario no existe."
        )

    return usuario


# ==========================================
# CONSULTAR PERMISOS DE UN USUARIO
# ==========================================

def listar_permisos_usuario(
    db: Session,
    usuario_id: int
):

    usuario = obtener_usuario(db, usuario_id)

    permisos = db.query(Permiso).order_by(
        Permiso.modulo,
        Permiso.accion
    ).all()

    permisos_rol = {
        permiso.id
        for permiso in usuario.rol.permisos
    } if usuario.rol else set()

    personalizados = {
        asignacion.permiso_id: asignacion.permitido
        for asignacion in usuario.permisos_personalizados
    }

    resultado = []

    for permiso in permisos:

        tiene_personalizado = permiso.id in personalizados

        if tiene_personalizado:
            permitido = personalizados[permiso.id]
        else:
            permitido = permiso.id in permisos_rol

        resultado.append({
            "permiso_id": permiso.id,
            "modulo": permiso.modulo,
            "accion": permiso.accion,
            "permitido": permitido,
            "personalizado": tiene_personalizado,
        })

    return resultado


# ==========================================
# ASIGNAR O ACTUALIZAR PERMISO INDIVIDUAL
# ==========================================

def actualizar_permiso_usuario(
    db: Session,
    usuario_id: int,
    permiso_id: int,
    permitido: bool
):

    usuario = obtener_usuario(db, usuario_id)

    permiso = db.query(Permiso).filter(
        Permiso.id == permiso_id
    ).first()

    if not permiso:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El permiso no existe."
        )

    # Proteger los permisos esenciales del Administrador.
    if (
        usuario.rol
        and usuario.rol.nombre.strip().casefold() == "administrador"
        and (permiso.modulo, permiso.accion)
        in PERMISOS_ADMIN_PROTEGIDOS
        and permitido is False
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=(
                "No puedes bloquear individualmente los "
                "permisos esenciales de un Administrador."
            )
        )

    asignacion = db.query(UsuarioPermiso).filter(
        UsuarioPermiso.usuario_id == usuario.id,
        UsuarioPermiso.permiso_id == permiso.id
    ).first()

    if asignacion:
        asignacion.permitido = permitido
    else:
        asignacion = UsuarioPermiso(
            usuario_id=usuario.id,
            permiso_id=permiso.id,
            permitido=permitido
        )
        db.add(asignacion)

    try:
        db.commit()
        db.refresh(asignacion)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudo actualizar el permiso del usuario."
        )

    return {
        "mensaje": "Permiso personalizado actualizado correctamente.",
        "usuario_id": usuario.id,
        "permiso_id": permiso.id,
        "modulo": permiso.modulo,
        "accion": permiso.accion,
        "permitido": asignacion.permitido,
    }


# ==========================================
# RESTAURAR PERMISO HEREDADO DEL ROL
# ==========================================

def restaurar_permiso_usuario(
    db: Session,
    usuario_id: int,
    permiso_id: int
):

    usuario = obtener_usuario(db, usuario_id)

    asignacion = db.query(UsuarioPermiso).filter(
        UsuarioPermiso.usuario_id == usuario.id,
        UsuarioPermiso.permiso_id == permiso_id
    ).first()

    if not asignacion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                "El usuario no tiene una personalización "
                "para este permiso."
            )
        )

    try:
        db.delete(asignacion)
        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudo restaurar el permiso original."
        )

    return {
        "mensaje": "Se restauró el permiso heredado del rol.",
        "usuario_id": usuario.id,
        "permiso_id": permiso_id,
    }
