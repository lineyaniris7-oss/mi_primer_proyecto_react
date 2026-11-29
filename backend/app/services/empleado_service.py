
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.modelos import Rol, Usuario
from app.schemas.empleado import EmpleadoCreate
from app.services.seguridad import hashear_password


def crear_empleado(db: Session, datos: EmpleadoCreate):
    correo = str(datos.correo).strip().lower()

    # Verificar si el correo ya está registrado
    usuario_existente = db.query(Usuario).filter(
        Usuario.correo == correo
    ).first()

    if usuario_existente:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe una cuenta con ese correo."
        )

    # Buscar el rol Empleado
    rol = db.query(Rol).filter(
        Rol.nombre == "Empleado",
        Rol.activo == True
    ).first()

    if not rol:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="El rol Empleado no existe o está inactivo."
        )

    # Crear la cuenta del empleado
    empleado = Usuario(
        nombre=datos.nombre.strip(),
        apellido=datos.apellido.strip(),
        correo=correo,
        password_hash=hashear_password(datos.contrasena),
        rol_id=rol.id
    )

    try:
        db.add(empleado)
        db.commit()
        db.refresh(empleado)
    except Exception:
        db.rollback()
        raise

    return {
        "id": empleado.id,
        "nombre": empleado.nombre,
        "apellido": empleado.apellido,
        "correo": empleado.correo,
        "rol": rol.nombre,
        "mensaje": "Empleado creado correctamente."
    }


def listar_empleados(db: Session):
    empleados = (
        db.query(Usuario)
        .join(Rol)
        .filter(Rol.nombre == "Empleado")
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
            "activo": empleado.activo
        }
        for empleado in empleados
    ]


def desactivar_empleado(db: Session, empleado_id: int):
    empleado = (
        db.query(Usuario)
        .join(Rol)
        .filter(
            Usuario.id == empleado_id,
            Rol.nombre == "Empleado"
        )
        .first()
    )

    if not empleado:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Empleado no encontrado."
        )

    if not empleado.activo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Este empleado ya está desactivado."
        )

    empleado.activo = False

    try:
        db.commit()
        db.refresh(empleado)
    except Exception:
        db.rollback()
        raise

    return {
        "mensaje": "Empleado desactivado correctamente.",
        "id": empleado.id,
        "nombre": empleado.nombre,
        "apellido": empleado.apellido,
        "correo": empleado.correo,
        "activo": empleado.activo
    }
