# segundo_proyecto

Aplicación web full stack desarrollada para el **Segundo Entregable** de la competencia *React* del SENA (Ficha 3504434, Trimestre 03, Ambiente 701, Instructor: Jhan Hader Muñoz).

- **Frontend:** React + Vite, React Router DOM, Tailwind CSS
- **Backend:** Python + FastAPI (API REST)
- **Base de datos:** PostgreSQL (Neon)
- **Roles:** Administrador, Empleado y Cliente

---

## Tabla de contenido

1. [Descripción](#descripción)
2. [Funcionalidades](#funcionalidades)
3. [Tecnologías](#tecnologías)
4. [Estructura del proyecto](#estructura-del-proyecto)
5. [Requisitos previos](#requisitos-previos)
6. [Instalación y ejecución](#instalación-y-ejecución)
7. [Variables de entorno](#variables-de-entorno)
8. [Roles y permisos](#roles-y-permisos)
9. [Endpoints y documentación (Swagger)](#endpoints-y-documentación-swagger)
10. [Scripts auxiliares](#scripts-auxiliares)
11. [Seguridad](#seguridad)
12. [Cumplimiento del entregable](#cumplimiento-del-entregable)
13. [Autora](#autora)

---

## Descripción

Este proyecto continúa el primer avance (React + Vite, React Router DOM, componentes reutilizables y carrusel de diez imágenes) y agrega:

- Interfaz moderna y responsiva con **Tailwind CSS**.
- Sistema de autenticación: **inicio de sesión**, **registro de clientes en modal** y **recuperación de contraseña**.
- **Validaciones en tiempo real** en todos los formularios.
- **Panel administrativo** con Sidebar y Navbar fijos, gestión de usuarios, roles y permisos, y operaciones CRUD.
- **Backend con FastAPI** conectado a una base de datos, con autenticación y autorización.

## Funcionalidades

### Sitio público
- Páginas: Inicio, Nosotros, Contacto, Servicios, Eventos, detalle de servicio y detalle de evento.
- Header (Navbar) fijo y Footer con logotipo, enlaces internos, redes sociales, contacto, Google Maps y derechos reservados.
- Carrusel de diez imágenes con título y descripción.
- Botón flotante de WhatsApp y botón para volver arriba (`ScrollToTop`).

### Autenticación
- **Login:** correo, contraseña, "Recordarme", enlace a recuperar contraseña y botón para crear cuenta.
- **RegisterModal:** formulario de registro dentro de una ventana modal (nombre, apellido, tipo y número de documento, dirección, teléfono, correo, contraseña, confirmación y aceptación de tratamiento de datos).
- **RecoverPassword:** componente independiente para solicitar la recuperación por correo.
- **Contraseña segura:** mínimo 10 caracteres, mayúscula, minúscula, número, carácter especial, sin incluir nombre ni apellido y coincidencia con la confirmación.
- Validaciones con RegEx, longitud mínima/máxima, formato de correo, documento y teléfono, con indicadores visuales (campo válido, con error o pendiente).

### Panel administrativo
- Sidebar y Navbar fijos, independiente de la interfaz pública.
- Módulos con CRUD: **usuarios, empleados, servicios, eventos, reservas, reservas de eventos y mensajes**.
- Estados **activo / inactivo**, confirmación antes de eliminar, alertas de éxito y de error.
- Acceso a los módulos según el rol del usuario autenticado y cierre de sesión.

### Paneles por rol
- **Cliente:** resumen, mis datos, mis reservas y mis mensajes.
- **Empleado:** módulos autorizados según sus permisos.

## Tecnologías

| Capa | Herramientas |
|------|--------------|
| Frontend | React, Vite, React Router DOM, Tailwind CSS, React Hooks (`useState`, `useEffect`, hook propio `useForm`) |
| Backend | Python, FastAPI, Uvicorn, SQLAlchemy |
| Base de datos | PostgreSQL (Neon) |
| Documentación API | Swagger UI (incluido en FastAPI) |
| Herramientas | VS Code, Git y GitHub, ESLint |

> Ajusta esta tabla con las librerías exactas de tu `package.json` y `requirements.txt` (por ejemplo Axios o Fetch API para consumir la API).

## Estructura del proyecto

```
segundo_proyecto/
│
├── backend/
│   ├── app/
│   │   ├── database/
│   │   │   ├── __init__.py
│   │   │   └── conexion.py              # Conexión con la base de datos
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   └── modelos.py               # Modelos (tablas)
│   │   ├── routers/                     # Endpoints de la API
│   │   │   ├── auth.py
│   │   │   ├── configuracion_flota.py
│   │   │   ├── empleados.py
│   │   │   ├── eventos.py
│   │   │   ├── mensajes.py
│   │   │   ├── reservas_eventos.py
│   │   │   ├── reservas.py
│   │   │   ├── servicios.py
│   │   │   └── usuarios.py
│   │   ├── schemas/                     # Esquemas de validación (Pydantic)
│   │   │   ├── auth.py
│   │   │   ├── configuracion_flota.py
│   │   │   ├── empleado.py
│   │   │   ├── evento.py
│   │   │   ├── mensaje.py
│   │   │   ├── reserva_evento.py
│   │   │   ├── reserva.py
│   │   │   ├── servicio.py
│   │   │   └── usuario.py
│   │   ├── services/                    # Lógica de negocio
│   │   │   ├── almacenamiento_service.py
│   │   │   ├── auth_service.py
│   │   │   ├── configuracion_flota_service.py
│   │   │   ├── correo_service.py
│   │   │   ├── empleado_service.py
│   │   │   ├── evento_service.py
│   │   │   ├── mensaje_service.py
│   │   │   ├── recuperacion_service.py
│   │   │   ├── reserva_evento_service.py
│   │   │   ├── reserva_service.py
│   │   │   ├── seguridad.py             # Hash de contraseñas y tokens
│   │   │   ├── servicio_service.py
│   │   │   └── usuario_service.py
│   │   ├── __init__.py
│   │   └── main.py                      # Punto de entrada de FastAPI
│   ├── .env                             # Variables reales (NO se sube a GitHub)
│   ├── .env.example                     # Plantilla de variables de entorno
│   ├── crear_admin.py                   # Crea el usuario administrador inicial
│   ├── registrar_permisos_eventos.py    # Registra los permisos del módulo de eventos
│   └── requirements.txt                 # Dependencias de Python
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   │   └── images/                  # Imágenes del carrusel y del sitio
│   │   ├── components/
│   │   │   ├── admin/                   # Módulos del panel administrativo
│   │   │   │   ├── empleados/           # EmpleadoFormulario, EmpleadosAdmin, EmpleadosTabla
│   │   │   │   ├── eventos/             # EventoFormulario, EventosAdmin, EventosTabla
│   │   │   │   ├── mensajes/            # MensajesAdmin
│   │   │   │   ├── reservas/            # ReservaFormulario, ReservasAdmin, ReservasTabla
│   │   │   │   ├── servicios/           # ServicioFormulario, ServiciosAdmin, ServiciosTabla
│   │   │   │   └── usuarios/            # UsuariosAdmin, UsuariosTabla
│   │   │   ├── cliente/                 # MensajesCliente, MisDatos, MisReservas, ResumenCliente
│   │   │   ├── empleado/                # Componentes del panel de empleado
│   │   │   ├── Carousel.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── InputField.jsx
│   │   │   ├── RecoverPassword.jsx
│   │   │   ├── RegisterModal.jsx
│   │   │   ├── ScrollToTop.jsx
│   │   │   └── WhatsAppButton.jsx
│   │   ├── hooks/
│   │   │   └── useForm.js               # Manejo de formularios y validaciones
│   │   ├── pages/
│   │   │   ├── Admin.jsx
│   │   │   ├── Cliente.jsx
│   │   │   ├── Contacto.jsx
│   │   │   ├── DetalleEvento.jsx
│   │   │   ├── DetalleServicio.jsx
│   │   │   ├── Empleado.jsx
│   │   │   ├── Eventos.jsx
│   │   │   ├── Index.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Nosotros.jsx
│   │   │   ├── RecuperarContrasena.jsx
│   │   │   └── Servicios.jsx
│   │   ├── routes/
│   │   │   ├── AppRoutes.jsx            # Definición de rutas
│   │   │   └── ProtectedRoute.jsx       # Protección de rutas por rol
│   │   ├── services/                    # Consumo de la API REST
│   │   │   ├── authService.js
│   │   │   ├── empleadoService.js
│   │   │   ├── eventoService.js
│   │   │   ├── imagenService.js
│   │   │   ├── mensajeService.js
│   │   │   ├── reservaEventoService.js
│   │   │   ├── reservaService.js
│   │   │   ├── servicioService.js
│   │   │   └── usuarioService.js
│   │   ├── utils/
│   │   │   └── validaciones.js          # Funciones de validación y RegEx
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env                             # Variables reales (NO se sube a GitHub)
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── README.md
│
└── .gitignore
```

## Requisitos previos

- [Node.js](https://nodejs.org/) 18 o superior y npm
- [Python](https://www.python.org/) 3.10 o superior
- Una base de datos PostgreSQL (por ejemplo, un proyecto en [Neon](https://neon.tech/))
- Git

## Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd segundo_proyecto
```

### 2. Backend (FastAPI)

```bash
cd backend

# Crear y activar el entorno virtual
python -m venv .venv
# Windows:
.venv\Scripts\activate
# Linux / macOS:
source .venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Crear el archivo .env a partir de la plantilla y completar los valores
copy .env.example .env      # Windows
# cp .env.example .env      # Linux / macOS

# (Primera vez) crear el administrador inicial
python crear_admin.py

# Iniciar el servidor
uvicorn app.main:app --reload
```

El backend queda disponible en `http://127.0.0.1:8000`.

### 3. Frontend (React + Vite)

En otra terminal:

```bash
cd frontend
npm install

# Crear el archivo .env (ver sección de variables de entorno)

npm run dev
```

El frontend queda disponible normalmente en `http://localhost:5173`.

## Variables de entorno

Nunca se suben credenciales reales al repositorio. Cada carpeta incluye (o debe incluir) una plantilla `.env.example` con **solo los nombres** de las variables.

**`backend/.env.example`** (ejemplo, ajusta los nombres a los que usa tu código):

```env
DATABASE_URL=postgresql://usuario:contraseña@host/basedatos
SECRET_KEY=cambia_esta_clave
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
# Correo para recuperación de contraseña
MAIL_USER=
MAIL_PASSWORD=
```

**`frontend/.env`** (ejemplo):

```env
VITE_API_URL=http://127.0.0.1:8000
```

## Roles y permisos

| Rol | Acceso |
|-----|--------|
| **Administrador** | Gestiona usuarios, roles, permisos y todos los módulos del panel. |
| **Empleado** | Solo los módulos que su rol y permisos autorizan. |
| **Cliente** | Su panel personal: resumen, datos, reservas y mensajes. |

Los permisos se validan **tanto en el frontend** (`ProtectedRoute` y menú del panel) **como en el backend** (autenticación y autorización en los routers), para que un usuario no pueda ejecutar operaciones no autorizadas.

## Endpoints y documentación (Swagger)

Con el backend en ejecución, la documentación interactiva está en:

- Swagger UI: <http://127.0.0.1:8000/docs>

Grupos de endpoints (routers): `auth`, `usuarios`, `empleados`, `servicios`, `eventos`, `reservas`, `reservas_eventos`, `mensajes` y `configuracion_flota`.

Métodos HTTP usados: `GET` (consultar), `POST` (registrar), `PUT`/`PATCH` (actualizar) y `DELETE` (eliminar).

## Scripts auxiliares

| Script | Para qué sirve |
|--------|----------------|
| `backend/crear_admin.py` | Crea el usuario administrador inicial. |
| `backend/registrar_permisos_eventos.py` | Registra en la base de datos los permisos del módulo de eventos. |

## Seguridad

- Las contraseñas se almacenan con **hash seguro** desde el backend; nunca en texto plano.
- Las credenciales y claves secretas van en archivos `.env`, que están en `.gitignore`.
- Autenticación y autorización controladas en el backend.
- Manejo de errores y códigos de estado HTTP adecuados.

## Cumplimiento del entregable

- [x] Integración de Tailwind CSS con Vite
- [x] Header fijo, Footer completo, botón flotante de WhatsApp
- [x] Carrusel con diez imágenes, títulos y descripciones
- [x] Login, RegisterModal y RecoverPassword
- [x] Validaciones en tiempo real
- [x] Componentes reutilizables y React Hooks
- [x] Panel administrativo con Sidebar y Navbar
- [x] Roles y permisos
- [x] CRUD con estados activo/inactivo y confirmación al eliminar
- [x] Backend FastAPI con API REST y Swagger UI
- [x] Base de datos conectada
- [ ] Script SQL de creación de la base de datos (si aplica)
- [ ] Evidencias (capturas de pantalla) de frontend, panel, backend y base de datos

## Autora

**Line Yaniris Galeano Patiño**
Aprendiz SENA — Centro de Servicios y Gestión Empresarial, Medellín, Antioquia