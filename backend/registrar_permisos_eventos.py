
from app.database.conexion import SessionLocal
from app.models.modelos import Rol, Permiso


ACCIONES = ["crear", "leer", "actualizar", "eliminar"]


def asignar_permisos(db, rol, modulo, acciones):
    for accion in acciones:
        permiso = db.query(Permiso).filter_by(
            modulo=modulo,
            accion=accion
        ).first()

        if not permiso:
            permiso = Permiso(
                modulo=modulo,
                accion=accion
            )
            db.add(permiso)
            db.flush()

        if permiso not in rol.permisos:
            rol.permisos.append(permiso)

        print(
            f"Permiso asignado: {rol.nombre} - "
            f"{modulo} - {accion}"
        )


db = SessionLocal()

try:
    administrador = db.query(Rol).filter_by(
        nombre="Administrador"
    ).first()

    empleado = db.query(Rol).filter_by(
        nombre="Empleado"
    ).first()

    cliente = db.query(Rol).filter_by(
        nombre="Cliente"
    ).first()

    if not administrador:
        raise ValueError("No existe el rol Administrador.")

    if not empleado:
        raise ValueError("No existe el rol Empleado.")

    # ADMINISTRADOR: control total de eventos y reservas.
    asignar_permisos(
        db,
        administrador,
        "eventos",
        ACCIONES
    )

    asignar_permisos(
        db,
        administrador,
        "reservas_eventos",
        ACCIONES
    )

    # ADMINISTRADOR: gestión de usuarios.
    # No se incluye crear porque el registro es público.
    asignar_permisos(
        db,
        administrador,
        "usuarios",
        ["leer", "actualizar", "eliminar"]
    )

    # EMPLEADO: puede crear y consultar eventos.
    asignar_permisos(
        db,
        empleado,
        "eventos",
        ["crear", "leer"]
    )

    # EMPLEADO: puede gestionar reservas de eventos.
    asignar_permisos(
        db,
        empleado,
        "reservas_eventos",
        ["crear", "leer", "actualizar"]
    )

    # CLIENTE: puede crear y consultar sus reservas.
    if cliente:
        asignar_permisos(
            db,
            cliente,
            "reservas_eventos",
            ["crear", "leer"]
        )
    else:
        print("No se encontró el rol Cliente.")

    db.commit()

    print("\nPermisos registrados correctamente.")

except Exception as error:
    db.rollback()
    print("Error al registrar permisos:", error)

finally:
    db.close()
