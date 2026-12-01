
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.modelos import Rol, Permiso, Usuario


# Permisos esenciales que debe conservar el Administrador.
PERMISOS_ADMIN_ESENCIALES = [
    ("usuarios", "crear"),
    ("usuarios", "leer"),
    ("usuarios", "actualizar"),
    ("usuarios", "eliminar"),
    ("roles", "crear"),
    ("roles", "leer"),
    ("roles", "actualizar"),
    ("permisos", "crear"),
    ("permisos", "leer"),
]


def es_rol_administrador(rol: Rol) -> bool:
    return rol.nombre.strip().casefold() == "administrador"


# ==========================================
# CREAR UN ROL
# ==========================================

def crear_rol(db: Session, datos) -> dict:

    nombre = datos.nombre.strip()

    existente = (
        db.query(Rol)
        .filter(Rol.nombre.ilike(nombre))
        .first()
    )

    if existente:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe un rol con ese nombre."
        )

    rol = Rol(
        nombre=nombre,
        descripcion=datos.descripcion,
        activo=True,
    )

    try:
        db.add(rol)
        db.commit()
        db.refresh(rol)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudo crear el rol."
        )

    return {
        "mensaje": "Rol creado correctamente.",
        "id": rol.id,
        "nombre": rol.nombre,
    }


# ==========================================
# CONSULTAR TODOS LOS ROLES
# ==========================================

def listar_roles(db: Session) -> list[dict]:

    roles = (
        db.query(Rol)
        .order_by(Rol.id.asc())
        .all()
    )

    return [
        {
            "id": rol.id,
            "nombre": rol.nombre,
            "descripcion": rol.descripcion,
            "activo": rol.activo,
            "permisos": [
                {
                    "id": permiso.id,
                    "modulo": permiso.modulo,
                    "accion": permiso.accion,
                }
                for permiso in rol.permisos
            ],
        }
        for rol in roles
    ]


# ==========================================
# ACTUALIZAR UN ROL
# ==========================================

def actualizar_rol(db: Session, rol_id: int, datos) -> dict:

    rol = db.query(Rol).filter(
        Rol.id == rol_id
    ).first()

    if not rol:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El rol no existe."
        )

    if datos.nombre is not None:
        nombre = datos.nombre.strip()

        if es_rol_administrador(rol):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No puedes cambiar el nombre del rol Administrador."
            )

        existente = (
            db.query(Rol)
            .filter(
                Rol.nombre.ilike(nombre),
                Rol.id != rol_id,
            )
            .first()
        )

        if existente:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Ya existe otro rol con ese nombre."
            )

        rol.nombre = nombre

    if datos.descripcion is not None:
        rol.descripcion = datos.descripcion

    try:
        db.commit()
        db.refresh(rol)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudo actualizar el rol."
        )

    return {
        "mensaje": "Rol actualizado correctamente.",
        "id": rol.id,
        "nombre": rol.nombre,
        "descripcion": rol.descripcion,
    }


# ==========================================
# ACTIVAR O DESACTIVAR UN ROL
# ==========================================

def cambiar_estado_rol(
    db: Session,
    rol_id: int,
    activo: bool,
) -> dict:

    rol = db.query(Rol).filter(
        Rol.id == rol_id
    ).first()

    if not rol:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El rol no existe."
        )

    if es_rol_administrador(rol) and not activo:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No puedes desactivar el rol Administrador."
        )

    if not activo:
        usuarios_activos = (
            db.query(Usuario)
            .filter(
                Usuario.rol_id == rol_id,
                Usuario.activo.is_(True),
            )
            .count()
        )

        if usuarios_activos > 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "No puedes desactivar este rol porque "
                    "tiene usuarios activos asignados."
                )
            )

    rol.activo = activo

    try:
        db.commit()
        db.refresh(rol)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudo cambiar el estado del rol."
        )

    return {
        "mensaje": (
            "Rol activado correctamente."
            if activo
            else "Rol desactivado correctamente."
        ),
        "id": rol.id,
        "activo": rol.activo,
    }


# ==========================================
# CONSULTAR TODOS LOS PERMISOS DISPONIBLES
# ==========================================

def listar_permisos(db: Session) -> list[dict]:

    permisos = (
        db.query(Permiso)
        .order_by(Permiso.modulo, Permiso.accion)
        .all()
    )

    return [
        {
            "id": permiso.id,
            "modulo": permiso.modulo,
            "accion": permiso.accion,
        }
        for permiso in permisos
    ]


# ==========================================
# CREAR UN PERMISO
# ==========================================

def crear_permiso(db: Session, datos) -> dict:

    modulo = datos.modulo.strip().lower()
    accion = datos.accion.strip().lower()

    existente = (
        db.query(Permiso)
        .filter(
            Permiso.modulo == modulo,
            Permiso.accion == accion,
        )
        .first()
    )

    if existente:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Este permiso ya existe."
        )

    permiso = Permiso(
        modulo=modulo,
        accion=accion,
    )

    try:
        db.add(permiso)
        db.commit()
        db.refresh(permiso)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudo crear el permiso."
        )

    return {
        "mensaje": "Permiso creado correctamente.",
        "id": permiso.id,
        "modulo": permiso.modulo,
        "accion": permiso.accion,
    }


# ==========================================
# ASIGNAR PERMISOS A UN ROL
# ==========================================

def actualizar_permisos_rol(
    db: Session,
    rol_id: int,
    permisos_ids: list[int],
) -> dict:

    rol = db.query(Rol).filter(
        Rol.id == rol_id
    ).first()

    if not rol:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El rol no existe."
        )

    # Eliminar IDs repetidos.
    permisos_ids = list(set(permisos_ids))

    permisos = (
        db.query(Permiso)
        .filter(Permiso.id.in_(permisos_ids))
        .all()
    )

    if len(permisos) != len(permisos_ids):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uno o varios permisos seleccionados no existen."
        )

    # Proteger los permisos esenciales del Administrador.
    if es_rol_administrador(rol):

        permisos_esenciales_existentes = (
            db.query(Permiso)
            .filter(
                Permiso.modulo.in_(
                    [modulo for modulo, accion in PERMISOS_ADMIN_ESENCIALES]
                )
            )
            .all()
        )

        permisos_requeridos_ids = {
            permiso.id
            for permiso in permisos_esenciales_existentes
            if (
                permiso.modulo,
                permiso.accion
            ) in PERMISOS_ADMIN_ESENCIALES
        }

        permisos_seleccionados_ids = {
            permiso.id
            for permiso in permisos
        }

        if not permisos_requeridos_ids.issubset(
            permisos_seleccionados_ids
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    "No puedes quitar los permisos esenciales "
                    "de administración del sistema."
                )
            )

    # Reemplazar los permisos del rol.
    rol.permisos = permisos

    try:
        db.commit()
        db.refresh(rol)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudieron actualizar los permisos del rol."
        )

    return {
        "mensaje": "Permisos del rol actualizados correctamente.",
        "rol": rol.nombre,
        "permisos": [
            {
                "id": permiso.id,
                "modulo": permiso.modulo,
                "accion": permiso.accion,
            }
            for permiso in rol.permisos
        ],
    }
