
from app.database.conexion import SessionLocal
from app.models.modelos import Rol, Permiso


def asignar_permisos(db, rol, modulo, acciones):
    for accion in acciones:
        permiso = db.query(Permiso).filter_by(
            modulo=modulo,
            accion=accion,
        ).first()

        if not permiso:
            permiso = Permiso(
                modulo=modulo,
                accion=accion,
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

    if not cliente:
        raise ValueError("No existe el rol Cliente.")

    # ==========================================
    # ADMINISTRADOR
    # ==========================================

    permisos_administrador = {
        "eventos": [
            "crear", "leer", "actualizar", "eliminar"
        ],
        "servicios": [
            "crear", "leer", "actualizar", "eliminar"
        ],
        "reservas": [
            "crear", "leer", "actualizar", "eliminar"
        ],
        "reservas_eventos": [
            "crear", "leer", "actualizar", "eliminar"
        ],
        "usuarios": [
            "crear", "leer", "actualizar", "eliminar"
        ],
        "roles": [
            "crear", "leer", "actualizar"
        ],
        "permisos": [
            "crear", "leer"
        ],
        "configuracion_flota": [
            "crear", "leer", "actualizar"
        ],
        "empleados": [
            "crear", "leer", "actualizar"
        ],
        "mensajes": [
            "leer", "actualizar", "eliminar"
        ],
    }

    for modulo, acciones in permisos_administrador.items():
        asignar_permisos(
            db,
            administrador,
            modulo,
            acciones,
        )

    # ==========================================
    # EMPLEADO
    # ==========================================

    permisos_empleado = {
        "eventos": [
            "crear", "leer"
        ],
        "servicios": [
            "crear", "leer", "actualizar"
        ],
        "reservas": [
            "crear", "leer", "actualizar"
        ],
        "reservas_eventos": [
            "crear", "leer", "actualizar"
        ],
        "mensajes": [
            "leer", "actualizar"
        ],
    }

    for modulo, acciones in permisos_empleado.items():
        asignar_permisos(
            db,
            empleado,
            modulo,
            acciones,
        )

    # ==========================================
    # CLIENTE
    # ==========================================

    permisos_cliente = {
        "reservas": [
            "crear", "leer"
        ],
        "reservas_eventos": [
            "crear", "leer"
        ],
    }

    for modulo, acciones in permisos_cliente.items():
        asignar_permisos(
            db,
            cliente,
            modulo,
            acciones,
        )

    # ==========================================
    # GUARDAR CAMBIOS
    # ==========================================

    db.commit()

    print("\nPermisos registrados correctamente.")

except Exception as error:
    db.rollback()
    print("Error al registrar permisos:", error)

finally:
    db.close()
