
from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.modelos import Rol, Usuario
from app.schemas.empleado import EmpleadoCreate
from app.services.seguridad import hashear_password


def exigir_administrador(usuario):
    rol = (
        usuario.rol.nombre.strip().casefold()
        if usuario and usuario.rol
        else ""
    )

    if rol != "administrador":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo el administrador puede gestionar empleados.",
        )


# CREAR EMPLEADO
def crear_empleado(
    db: Session,
    datos: EmpleadoCreate,
    usuario,
):
    exigir_administrador(usuario)

    correo = str(datos.correo).strip().lower()

    try:
        usuario_existente = db.query(Usuario).filter(
            func.lower(Usuario.correo) == correo
        ).first()

        if usuario_existente:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Ya existe una cuenta con ese correo.",
            )

        rol = db.query(Rol).filter(
            func.lower(Rol.nombre) == "empleado",
            Rol.activo.is_(True),
        ).first()

        if not rol:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="El rol Empleado no existe o está inactivo.",
            )

        empleado = Usuario(
            nombre=datos.nombre.strip(),
            apellido=datos.apellido.strip(),
            correo=correo,
            password_hash=hashear_password(datos.contrasena),
            rol_id=rol.id,
        )

        db.add(empleado)
        db.commit()
        db.refresh(empleado)

        return {
            "id": empleado.id,
            "nombre": empleado.nombre,
            "apellido": empleado.apellido,
            "correo": empleado.correo,
            "rol": rol.nombre,
            "mensaje": "Empleado creado correctamente.",
        }

    except HTTPException:
        db.rollback()
        raise

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible crear el empleado.",
        )


# LISTAR EMPLEADOS
def listar_empleados(
    db: Session,
    usuario,
):
    exigir_administrador(usuario)

    empleados = (
        db.query(Usuario)
        .join(Rol)
        .filter(
            func.lower(Rol.nombre) == "empleado"
        )
        .order_by(Usuario.id.desc())
        .all()
    )

    return [
        {
            "id": empleado.id,
            "nombre": empleado.nombre,
            "apellido": empleado.apellido,
            "correo": empleado.correo,
            "rol": empleado.rol.nombre,
            "activo": empleado.activo,
        }
        for empleado in empleados
    ]


# DESACTIVAR EMPLEADO
def desactivar_empleado(
    db: Session,
    empleado_id: int,
    usuario,
):
    exigir_administrador(usuario)

    try:
        empleado = (
            db.query(Usuario)
            .join(Rol)
            .filter(
                Usuario.id == empleado_id,
                func.lower(Rol.nombre) == "empleado",
            )
            .first()
        )

        if not empleado:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Empleado no encontrado.",
            )

        if not empleado.activo:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Este empleado ya está desactivado.",
            )

        empleado.activo = False

        db.commit()
        db.refresh(empleado)

        return {
            "mensaje": "Empleado desactivado correctamente.",
            "id": empleado.id,
            "nombre": empleado.nombre,
            "apellido": empleado.apellido,
            "correo": empleado.correo,
            "activo": empleado.activo,
        }

    except HTTPException:
        db.rollback()
        raise

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible desactivar el empleado.",
        )
