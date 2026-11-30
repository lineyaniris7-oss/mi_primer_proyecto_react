# Azyra Colombia — Segundo Proyecto

Aplicación web full stack desarrollada como parte del **Segundo Entregable de la competencia React** del SENA.

## Información académica

- **Ficha:** 3504434
- **Trimestre:** 03
- **Ambiente:** 701
- **Instructor:** Jhan Hader Muñoz
- **Aprendiz:** Line Yaniris Galeano Patiño

## Enlaces del proyecto

| Componente | Enlace |
|---|---|
| **Frontend – Sitio web público** | https://azyra-colombia-frontend.onrender.com |
| **Backend – API** | https://azyra-colombia-backend.onrender.com |
| **Documentación Swagger** | https://azyra-colombia-backend.onrender.com/docs |
| **Repositorio GitHub** | https://github.com/lineyaniris7-oss/mi_primer_proyecto_react |

Azyra Colombia es una plataforma web orientada a la gestión y consulta de servicios turísticos, eventos y reservas. Cuenta con diferentes tipos de usuarios y paneles de administración según sus roles y permisos.

---

## Tecnologías utilizadas

| Área | Tecnologías |
|---|---|
| Frontend | React, Vite, JavaScript |
| Estilos | Tailwind CSS |
| Navegación | React Router DOM |
| Backend | Python, FastAPI |
| ORM | SQLAlchemy |
| Base de datos | PostgreSQL (Neon) |
| API | REST |
| Validación | Pydantic |
| Documentación | Swagger UI |
| Imágenes | Cloudinary |
| Control de versiones | Git y GitHub |
| Despliegue | Render |

---

## Tabla de contenido

1. [Descripción del proyecto](#1-descripción-del-proyecto)
2. [Funcionalidades](#2-funcionalidades)
3. [Arquitectura del proyecto](#3-arquitectura-del-proyecto)
4. [Estructura de carpetas](#4-estructura-de-carpetas)
5. [Requisitos previos](#5-requisitos-previos)
6. [Instalación y ejecución local](#6-instalación-y-ejecución-local)
7. [Variables de entorno](#7-variables-de-entorno)
8. [Roles y permisos](#8-roles-y-permisos)
9. [API REST y documentación](#9-api-rest-y-documentación)
10. [Scripts auxiliares](#10-scripts-auxiliares)
11. [Seguridad](#11-seguridad)
12. [Despliegue](#12-despliegue)
13. [Cumplimiento del entregable](#13-cumplimiento-del-entregable)
14. [Autora](#14-autora)

---

## 1. Descripción del proyecto

Azyra Colombia es una aplicación web que integra un frontend desarrollado con React y un backend construido con FastAPI, conectado a una base de datos PostgreSQL alojada en Neon.

El proyecto amplía el primer avance realizado con React y agrega funcionalidades para la administración de usuarios, empleados, servicios turísticos, eventos, reservas y mensajes.

La aplicación cuenta con un sitio público y paneles privados para los diferentes tipos de usuarios.

### Objetivo

Desarrollar una aplicación web full stack que permita consultar y gestionar información turística, administrar servicios y eventos, controlar reservas y manejar usuarios mediante un sistema de autenticación, roles y permisos.

## 2. Funcionalidades

### 2.1. Sitio público

- Página de inicio.
- Página Nosotros.
- Página de Contacto.
- Consulta de servicios turísticos.
- Consulta de eventos.
- Visualización del detalle de servicios y eventos.
- Carrusel de imágenes.
- Navegación mediante menú principal.
- Diseño adaptable a dispositivos móviles.
- Botón flotante de WhatsApp.
- Pie de página con información y enlaces del sitio.

### 2.2. Autenticación y registro

- Inicio de sesión.
- Registro de clientes.
- Validación de formularios.
- Recuperación de contraseña.
- Manejo de sesiones y autenticación.
- Control de acceso a rutas protegidas.
- Gestión de contraseñas mediante hash.

### 2.3. Panel de administración

El administrador cuenta con acceso a los módulos de gestión de la plataforma:

- Usuarios.
- Empleados.
- Servicios.
- Eventos.
- Reservas.
- Mensajes.
- Roles y permisos.

Permite realizar las operaciones administrativas autorizadas sobre los diferentes módulos.

### 2.4. Panel de empleado

Permite realizar las funciones operativas autorizadas, entre ellas:

- Consultar servicios.
- Crear servicios.
- Consultar eventos.
- Crear eventos.
- Gestionar reservas.
- Consultar y gestionar mensajes.

Los eventos creados por empleados quedan pendientes de aprobación del administrador.

El empleado no tiene permisos para editar o eliminar eventos, eliminar servicios ni administrar usuarios o roles.

### 2.5. Panel de cliente

El cliente cuenta con un espacio personal que permite:

- Consultar su resumen.
- Visualizar y actualizar sus datos personales.
- Consultar sus reservas.
- Consultar sus mensajes.

### 2.6. Gestión de reservas

- Registro y consulta de reservas.
- Gestión de reservas de servicios y eventos.
- Consulta de disponibilidad.
- Cancelación de reservas.
- Actualización de los cupos disponibles de los eventos cuando se cancela una reserva.
- Capacidad máxima establecida para los eventos: **30 personas**.

---

## 3. Arquitectura del proyecto

El proyecto está dividido en dos aplicaciones principales:

**Frontend — React + Vite**

Se encarga de la interfaz gráfica, navegación, formularios, validaciones visuales y comunicación con el backend mediante solicitudes HTTP.

**Backend — FastAPI**

Se encarga de procesar las solicitudes, validar los datos, aplicar las reglas de negocio, controlar la autenticación y gestionar la comunicación con la base de datos.

**Base de datos — PostgreSQL en Neon**

Almacena la información de usuarios, empleados, servicios, eventos, reservas, permisos y demás datos de la aplicación.

### Flujo general de funcionamiento

```text
                 USUARIO
                    |
                    v
           FRONTEND - REACT
                    |
                    | Solicitudes HTTP
                    v
            BACKEND - FASTAPI
                    |
          ---------------------
          |         |         |
          v         v         v
       Routers   Services  Schemas
          |         |         |
          |         v         |
          |    Reglas de      |
          |     negocio      |
          |         |         |
          --------- v ---------
                    |
                    v
               SQLAlchemy
                    |
                    v
             BASE DE DATOS
             PostgreSQL Neon
```

---

## 4. Estructura de carpetas

El repositorio está organizado de la siguiente manera:

```text
segundo_proyecto/
│
├── backend/
│   ├── app/
│   │   ├── database/
│   │   │   ├── __init__.py
│   │   │   └── conexion.py
│   │   │
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   └── modelos.py
│   │   │
│   │   ├── routers/
│   │   │   ├── auth.py
│   │   │   ├── configuracion_flota.py
│   │   │   ├── empleados.py
│   │   │   ├── eventos.py
│   │   │   ├── mensajes.py
│   │   │   ├── reservas_eventos.py
│   │   │   ├── reservas.py
│   │   │   ├── servicios.py
│   │   │   └── usuarios.py
│   │   │
│   │   ├── schemas/
│   │   │   ├── auth.py
│   │   │   ├── configuracion_flota.py
│   │   │   ├── empleado.py
│   │   │   ├── evento.py
│   │   │   ├── mensaje.py
│   │   │   ├── reserva_evento.py
│   │   │   ├── reserva.py
│   │   │   ├── servicio.py
│   │   │   └── usuario.py
│   │   │
│   │   ├── services/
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
│   │   │   ├── seguridad.py
│   │   │   ├── servicio_service.py
│   │   │   └── usuario_service.py
│   │   │
│   │   ├── __init__.py
│   │   └── main.py
│   │
│   ├── .env.example
│   ├── crear_admin.py
│   ├── registrar_permisos_eventos.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   │   └── images/
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   │   ├── empleados/
│   │   │   │   ├── eventos/
│   │   │   │   ├── mensajes/
│   │   │   │   ├── reservas/
│   │   │   │   ├── servicios/
│   │   │   │   └── usuarios/
│   │   │   ├── cliente/
│   │   │   ├── empleado/
│   │   │   ├── Carousel.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── InputField.jsx
│   │   │   ├── RecoverPassword.jsx
│   │   │   ├── RegisterModal.jsx
│   │   │   ├── ScrollToTop.jsx
│   │   │   └── WhatsAppButton.jsx
│   │   │
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
└── .gitignore
```

### Descripción de las principales carpetas del backend

| Carpeta o archivo | Responsabilidad |
|---|---|
| `database/` | Configuración y conexión con PostgreSQL. |
| `models/` | Definición de los modelos de la base de datos. |
| `routers/` | Definición de las rutas y endpoints de la API. |
| `schemas/` | Validación y estructura de los datos mediante Pydantic. |
| `services/` | Lógica de negocio de la aplicación. |
| `main.py` | Inicialización de FastAPI y registro de los routers. |

### Descripción de las principales carpetas del frontend

| Carpeta | Responsabilidad |
|---|---|
| `components/` | Componentes reutilizables e interfaces de los módulos. |
| `pages/` | Páginas principales de la aplicación. |
| `routes/` | Configuración de rutas y protección de acceso. |
| `services/` | Comunicación con los endpoints del backend. |
| `hooks/` | Hooks personalizados. |
| `utils/` | Funciones auxiliares y validaciones. |
| `assets/` | Recursos gráficos e imágenes. |

---

## 5. Requisitos previos

Para ejecutar el proyecto localmente se necesita:

- [Node.js](https://nodejs.org/) y npm.
- [Python](https://www.python.org/).
- [Git](https://git-scm.com/).
- Una base de datos PostgreSQL, por ejemplo [Neon](https://neon.tech/).
- Un editor de código como Visual Studio Code.

---

## 6. Instalación y ejecución local

### 6.1. Clonar el repositorio

```bash
git clone https://github.com/lineyaniris7-oss/mi_primer_proyecto_react.git
cd mi_primer_proyecto_react
```

### 6.2. Configurar el backend

Ingresar a la carpeta:

```bash
cd backend
```

Crear un entorno virtual:

```bash
python -m venv .venv
```

Activar el entorno virtual en Windows:

```cmd
.venv\Scripts\activate
```

Instalar las dependencias:

```bash
pip install -r requirements.txt
```

Crear el archivo `.env` tomando como referencia `.env.example` y completar las variables requeridas por la aplicación.

Ejecutar el backend:

```bash
uvicorn app.main:app --reload
```

El backend estará disponible en:

```text
http://127.0.0.1:8000
```

La documentación interactiva estará disponible en:

```text
http://127.0.0.1:8000/docs
```

### 6.3. Configurar el frontend

Abrir otra terminal y regresar a la carpeta raíz del proyecto. Después ingresar a `frontend`:

```bash
cd frontend
```

Instalar las dependencias:

```bash
npm install
```

Configurar las variables de entorno del frontend según la dirección de la API.

Ejecutar el servidor de desarrollo:

```bash
npm run dev
```

Vite mostrará la dirección local del frontend, normalmente:

```text
http://localhost:5173
```

---

## 7. Variables de entorno

El proyecto utiliza variables de entorno para mantener separadas las configuraciones locales y las credenciales de los servicios externos.

### Backend

El backend utiliza el archivo:

```text
backend/.env
```

La plantilla de referencia es:

```text
backend/.env.example
```

Se deben configurar allí las variables que utiliza la aplicación, como la clave secreta de autenticación, la duración de los tokens, la conexión a la base de datos y las credenciales de los servicios externos que estén habilitados.

### Frontend

El frontend utiliza variables de entorno de Vite, definidas en un archivo `.env` dentro de la carpeta `frontend`.

Las variables públicas que necesite el frontend deben utilizar el prefijo `VITE_`.

**Importante:** Los archivos `.env` contienen información privada y no deben publicarse en GitHub. En Render, estas variables se configuran desde el apartado de variables de entorno de cada servicio.

---

## 8. Roles y permisos

La aplicación maneja tres roles principales:

| Rol | Descripción |
|---|---|
| Administrador | Tiene control administrativo de la plataforma y gestiona usuarios, roles, permisos y módulos. |
| Empleado | Realiza las operaciones autorizadas para su función, de acuerdo con los permisos asignados. |
| Cliente | Consulta los servicios y eventos públicos y gestiona su información personal y sus reservas. |

El control de acceso se realiza mediante las rutas protegidas del frontend y las validaciones de autenticación y autorización del backend.

Los usuarios que se registran públicamente reciben el rol inicial de Cliente. Los roles privilegiados son asignados mediante la administración de usuarios y permisos.

---

## 9. API REST y documentación

El backend está desarrollado con FastAPI y expone endpoints para la comunicación entre el frontend y la base de datos.

La documentación interactiva se genera automáticamente mediante Swagger UI.

### Documentación en producción

**Swagger UI:**

https://azyra-colombia-backend.onrender.com/docs

**OpenAPI:**

https://azyra-colombia-backend.onrender.com/openapi.json

### Documentación local

**Swagger UI:**

```text
http://127.0.0.1:8000/docs
```

**OpenAPI:**

```text
http://127.0.0.1:8000/openapi.json
```

### Grupos funcionales de la API

- Autenticación.
- Usuarios.
- Empleados.
- Servicios.
- Eventos.
- Reservas.
- Reservas de eventos.
- Mensajes.
- Configuración de flota.

### Métodos HTTP

| Método | Uso |
|---|---|
| GET | Consultar información. |
| POST | Crear registros o ejecutar operaciones. |
| PUT | Actualizar información. |
| PATCH | Actualizar parcialmente, cuando el endpoint lo permite. |
| DELETE | Eliminar registros, cuando el endpoint lo permite. |

Los endpoints y sus parámetros pueden consultarse directamente en Swagger.

---

## 10. Scripts auxiliares

El backend incluye scripts para realizar tareas administrativas sobre la base de datos.

| Archivo | Función |
|---|---|
| `crear_admin.py` | Permite crear el usuario administrador inicial. |
| `registrar_permisos_eventos.py` | Registra los permisos correspondientes al módulo de eventos. |

Estos scripts se ejecutan desde la carpeta `backend`, con el entorno virtual activo y las variables de entorno correctamente configuradas.

---

## 11. Seguridad

El proyecto contempla las siguientes medidas:

- Almacenamiento de contraseñas mediante hash.
- Uso de variables de entorno para credenciales y claves secretas.
- Exclusión de archivos `.env` del repositorio.
- Autenticación mediante tokens.
- Validación de permisos en el backend.
- Protección de rutas privadas en el frontend.
- Validación de los datos recibidos por la API mediante esquemas.

Los archivos `.env`, `.venv`, `node_modules` y `dist` no deben incluirse en el repositorio.

---

## 12. Despliegue

El proyecto se encuentra desplegado y funcionando en Render. Sus componentes están publicados de manera independiente y conectados entre sí.

### Servicios utilizados

| Componente | Servicio |
|---|---|
| Frontend | Render Static Site |
| Backend | Render Web Service |
| Base de datos | PostgreSQL en Neon |
| Imágenes | Cloudinary |

### Enlaces de producción

**Frontend – Azyra Colombia**

https://azyra-colombia-frontend.onrender.com

**Backend – API**

https://azyra-colombia-backend.onrender.com

**Documentación Swagger**

https://azyra-colombia-backend.onrender.com/docs

**Repositorio GitHub**

https://github.com/lineyaniris7-oss/mi_primer_proyecto_react

### Configuración de despliegue en Render

**Frontend:**

- Tipo de servicio: Static Site.
- Root Directory: `frontend`.
- Build Command: `npm install && npm run build`.
- Publish Directory: `dist`.

**Backend:**

- Tipo de servicio: Web Service.
- Root Directory: `backend`.
- Build Command: `pip install -r requirements.txt`.
- Start Command:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

El frontend consume la API publicada en Render. El backend se conecta a la base de datos PostgreSQL mediante sus variables de entorno y utiliza Cloudinary para la gestión de imágenes.

---

## 13. Cumplimiento del entregable

- [x] Aplicación desarrollada con React y Vite.
- [x] Integración de Tailwind CSS.
- [x] Uso de React Router DOM.
- [x] Componentes reutilizables.
- [x] Header y Footer.
- [x] Carrusel de imágenes.
- [x] Navegación entre páginas.
- [x] Formularios y validaciones.
- [x] Inicio de sesión y registro.
- [x] Recuperación de contraseña.
- [x] Panel administrativo.
- [x] Panel de empleado.
- [x] Panel de cliente.
- [x] Gestión de usuarios y permisos.
- [x] Gestión de servicios y eventos.
- [x] Gestión de reservas.
- [x] Módulo de mensajes.
- [x] Backend con FastAPI.
- [x] API REST.
- [x] Documentación Swagger.
- [x] Conexión con PostgreSQL en Neon.
- [x] Integración con Cloudinary.
- [x] Repositorio en GitHub.
- [x] Despliegue del frontend en Render.
- [x] Despliegue del backend en Render.
- [x] Comunicación entre frontend y backend.
- [x] Verificación del funcionamiento de la aplicación desplegada.

---

## 14. Autora

**Line Yaniris Galeano Patiño**

Aprendiz SENA

Centro de Servicios y Gestión Empresarial

Medellín, Antioquia, Colombia.