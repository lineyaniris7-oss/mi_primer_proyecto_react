
from getpass import getpass

from app.database.conexion import SessionLocal
from app.models.modelos import Rol, Usuario
from app.services.seguridad import hashear_password


db = SessionLocal()

try:
    nombre = input("Nombre del administrador: ").strip()
    apellido = input("Apellido del administrador: ").strip()
    correo = input("Correo del administrador: ").strip().lower()

    if not nombre or len(nombre) > 40:
        print("Nombre inválido.")
        raise SystemExit

    if not apellido or len(apellido) > 40:
        print("Apellido inválido.")
        raise SystemExit

    if not correo or len(correo) > 60:
        print("Correo inválido.")
        raise SystemExit

    if db.query(Usuario).filter(Usuario.correo == correo).first():
        print("Ya existe un usuario con ese correo.")
        raise SystemExit

    rol = db.query(Rol).filter(
        Rol.nombre == "Administrador"
    ).first()

    if not rol:
        print("El rol Administrador no existe en Neon.")
        raise SystemExit

    contrasena = getpass("Contraseña: ")
    confirmacion = getpass("Confirma la contraseña: ")

    if contrasena != confirmacion:
        print("Las contraseñas no coinciden.")
        raise SystemExit

    if len(contrasena) < 10 or len(contrasena.encode("utf-8")) > 72:
        print("La contraseña debe tener entre 10 y 72 bytes.")
        raise SystemExit

    usuario = Usuario(
        nombre=nombre,
        apellido=apellido,
        correo=correo,
        password_hash=hashear_password(contrasena),
        rol_id=rol.id
    )

    db.add(usuario)
    db.commit()

    print("Administrador creado correctamente.")

except Exception as error:
    db.rollback()
    print("No se pudo crear el administrador:", error)

finally:
    db.close()
