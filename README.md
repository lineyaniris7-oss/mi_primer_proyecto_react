
# Azyra Colombia 🇨🇴

**Un país. Mil maravillas. Infinitas historias.**

Azyra Colombia es una aplicación web full stack orientada a la consulta y gestión de experiencias turísticas, servicios, eventos, reservas y compras. Integra una interfaz desarrollada con React, un backend construido con FastAPI y una base de datos PostgreSQL.

Este proyecto fue desarrollado como parte del proceso formativo del SENA, dentro de la competencia de React, y evolucionó hasta convertirse en una plataforma web desplegada y funcional.

---

## Información académica

| Dato | Información |
|---|---|
| Ficha | 3504434 |
| Trimestre | 03 |
| Ambiente | 701 |
| Instructor | Jhan Hader Muñoz |
| Aprendiz | Line Yaniris Galeano Patiño |
| Proyecto | Azyra Colombia |

## Enlaces del proyecto

| Componente | Enlace |
|---|---|
| **Frontend – Sitio web** | https://azyra-colombia-frontend.onrender.com |
| **Backend – API REST** | https://azyra-colombia-backend.onrender.com |
| **Documentación Swagger** | https://azyra-colombia-backend.onrender.com/docs |
| **Repositorio GitHub** | https://github.com/lineyaniris7-oss/mi_primer_proyecto_react |

---

## Tabla de contenido

1. [Descripción del proyecto](#1-descripción-del-proyecto)
2. [Objetivos](#2-objetivos)
3. [Funcionalidades](#3-funcionalidades)
4. [Arquitectura](#4-arquitectura)
5. [Tecnologías utilizadas](#5-tecnologías-utilizadas)
6. [Estructura del proyecto](#6-estructura-del-proyecto)
7. [Requisitos previos](#7-requisitos-previos)
8. [Instalación y ejecución local](#8-instalación-y-ejecución-local)
9. [Variables de entorno](#9-variables-de-entorno)
10. [Roles y permisos](#10-roles-y-permisos)
11. [Flujo de compras, pagos y reservas](#11-flujo-de-compras-pagos-y-reservas)
12. [API REST y documentación](#12-api-rest-y-documentación)
13. [Seguridad](#13-seguridad)
14. [Despliegue](#14-despliegue)
15. [Scripts auxiliares](#15-scripts-auxiliares)
16. [Autora](#16-autora)

---

## 1. Descripción del proyecto

Azyra Colombia es una plataforma web que busca facilitar la consulta y gestión de experiencias turísticas, permitiendo a los usuarios conocer servicios, descubrir eventos y realizar compras desde un mismo sitio.

La aplicación cuenta con un sitio público y paneles privados según el tipo de usuario. Su arquitectura separa el frontend, el backend y la base de datos para organizar las responsabilidades y facilitar el mantenimiento del sistema.

La plataforma integra funcionalidades de autenticación, administración de usuarios, gestión de servicios y eventos, reservas, mensajería, pedidos, pagos y un chatbot de atención.

## 2. Objetivos

### Objetivo general

Desarrollar una aplicación web full stack para la gestión de servicios y experiencias turísticas, integrando tecnologías modernas de frontend y backend, persistencia de datos, autenticación y control de acceso mediante roles y permisos.

### Objetivos específicos

- Desarrollar una interfaz web interactiva y adaptable a diferentes dispositivos.
- Implementar una API REST para gestionar la información de la aplicación.
- Administrar usuarios mediante roles y permisos.
- Facilitar la publicación y consulta de servicios turísticos y eventos.
- Implementar un sistema de reservas y control de disponibilidad.
- Desarrollar un flujo de compras mediante carrito, pedidos y pagos.
- Integrar un chatbot para brindar información y orientación a los usuarios.
- Desplegar la aplicación en un entorno de producción.

## 3. Funcionalidades

### 3.1. Sitio público

- Página de inicio.
- Página Nosotros.
- Página de Contacto.
- Catálogo de servicios turísticos.
- Catálogo de eventos.
- Visualización del detalle de servicios y eventos.
- Carrusel de imágenes.
- Navegación mediante menú principal.
- Diseño adaptable a dispositivos móviles.
- Botón flotante de WhatsApp.
- Pie de página con información y enlaces.
- Chatbot para orientar y responder consultas sobre la plataforma.

### 3.2. Autenticación y registro

- Inicio de sesión.
- Registro de clientes.
- Validación de formularios.
- Recuperación de contraseña.
- Gestión de sesiones.
- Protección de rutas privadas.
- Almacenamiento seguro de contraseñas mediante hash.
- Control de acceso según roles y permisos.

### 3.3. Panel de administración

El administrador dispone de módulos para gestionar la plataforma:

- **Usuarios:** creación, consulta, actualización, cambio de roles, activación, desactivación y eliminación.
- **Empleados:** administración de empleados.
- **Servicios:** gestión de servicios turísticos.
- **Eventos:** creación, consulta, actualización y administración de eventos.
- **Reservas:** consulta y gestión de reservas de servicios y eventos.
- **Mensajes:** consulta y respuesta a mensajes.
- **Roles y permisos:** configuración de permisos generales y personalizados.

### 3.4. Panel de empleado

Permite realizar las operaciones autorizadas de acuerdo con los permisos asignados:

- Consultar servicios.
- Crear servicios.
- Consultar eventos.
- Crear eventos.
- Gestionar las reservas autorizadas.
- Consultar y responder mensajes.

Los eventos creados por empleados requieren aprobación administrativa antes de su publicación, de acuerdo con las reglas de negocio de la aplicación.

Las operaciones de administración de usuarios, roles y permisos están restringidas al administrador.

### 3.5. Panel de cliente

El cliente dispone de un espacio personal que permite:

- Consultar su resumen.
- Consultar y actualizar sus datos personales.
- Consultar sus reservas.
- Consultar sus mensajes y las respuestas recibidas.
- Consultar sus pedidos.
- Acceder al carrito de compras.

### 3.6. Servicios turísticos y eventos

- Consulta de servicios y eventos disponibles.
- Visualización de información y detalles.
- Gestión administrativa de los registros.
- Almacenamiento y visualización de imágenes.
- Control de capacidad y disponibilidad.
- Gestión de aprobación de eventos creados por empleados.
- Capacidad máxima establecida para los eventos: **30 personas**.

### 3.7. Carrito y pedidos

- Carrito persistente asociado al usuario.
- Incorporación y administración de experiencias seleccionadas.
- Gestión de pedidos.
- Resumen de los productos y valores de la compra.
- Inicio del proceso de checkout.
- Consulta del historial de pedidos.
- Seguimiento del estado de las compras.

### 3.8. Pagos y reservas

- Integración del flujo de pagos de Azyra Pay.
- Verificación del resultado del pago desde el backend.
- Actualización del estado de los pedidos.
- Validación de disponibilidad antes de generar las reservas.
- Creación automática de reservas confirmadas después de verificar el pago aprobado.
- Consulta de las reservas generadas por las compras.

### 3.9. Mensajes

- Envío de mensajes por parte de los usuarios autenticados.
- Consulta de conversaciones.
- Respuesta a mensajes por parte de los usuarios autorizados.
- Visualización de respuestas en el panel del cliente.
- Control de acceso a las operaciones según permisos.

---

## 4. Arquitectura

El proyecto está organizado en tres componentes principales:

### Frontend – React

Se encarga de la interfaz gráfica, navegación, formularios, validaciones visuales y comunicación con el backend mediante solicitudes HTTP.

### Backend – FastAPI

Procesa las solicitudes, valida los datos, aplica las reglas de negocio, controla la autenticación y autorización, y gestiona las operaciones sobre la base de datos.

### Base de datos – PostgreSQL

Almacena la información de usuarios, roles, permisos, servicios, eventos, reservas, pedidos, pagos, mensajes y demás registros de la aplicación.

### Flujo general de funcionamiento

```text
                  USUARIO
                     |
                     v
             FRONTEND - REACT
                     |
              Solicitudes HTTP
                     |
                     v
             BACKEND - FASTAPI
                     |
          +----------+----------+
          |          |          |
          v          v          v
        Routers   Services   Schemas
          |          |
          |     Reglas de negocio
          |          |
          +----------+
                     |
                     v
                 SQLAlchemy
                     |
                     v
              POSTGRESQL
                  NEON
```

---

## 5. Tecnologías utilizadas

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
| Documentación | Swagger UI / OpenAPI |
| Imágenes | Cloudinary |
| Control de versiones | Git y GitHub |
| Despliegue | Render |

---

## 6. Estructura del proyecto

El repositorio está dividido en dos aplicaciones principales:

```text
mi_primer_proyecto_react/
│
├── backend/
│   ├── app/
│   │   ├── database/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── schemas/
│   │   ├── services/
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
│   │   │   ├── cliente/
│   │   │   └── empleado/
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
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

### Principales carpetas del backend

| Carpeta o archivo | Responsabilidad |
|---|---|
| `database/` | Configuración y conexión con PostgreSQL. |
| `models/` | Definición de los modelos de datos. |
| `routers/` | Definición de las rutas y endpoints de la API. |
| `schemas/` | Validación y estructura de datos mediante Pydantic. |
| `services/` | Implementación de la lógica de negocio. |
| `main.py` | Inicialización de FastAPI y registro de los routers. |

### Principales carpetas del frontend

| Carpeta | Responsabilidad |
|---|---|
| `components/` | Componentes reutilizables y módulos de interfaz. |
| `pages/` | Páginas principales de la aplicación. |
| `routes/` | Configuración y protección de rutas. |
| `services/` | Comunicación con los endpoints del backend. |
| `hooks/` | Hooks personalizados. |
| `utils/` | Funciones auxiliares y validaciones. |
| `assets/` | Recursos gráficos e imágenes. |

---

## 7. Requisitos previos

Para ejecutar el proyecto localmente se necesita:

- [Node.js](https://nodejs.org/) y npm.
- [Python](https://www.python.org/).
- [Git](https://git-scm.com/).
- Una base de datos PostgreSQL, por ejemplo [Neon](https://neon.tech/).
- Un editor de código, como Visual Studio Code.

---

## 8. Instalación y ejecución local

### 8.1. Clonar el repositorio

```bash
git clone https://github.com/lineyaniris7-oss/mi_primer_proyecto_react.git

cd mi_primer_proyecto_react
```

### 8.2. Configurar el backend

Ingresar a la carpeta del backend:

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

Crear el archivo `.env` tomando como referencia `.env.example` y configurar las variables necesarias.

Ejecutar el servidor:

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

### 8.3. Configurar el frontend

Abrir una segunda terminal y regresar a la carpeta raíz del proyecto. Después ingresar a `frontend`:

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

## 9. Variables de entorno

El proyecto utiliza variables de entorno para separar la configuración local de las credenciales de los servicios externos.

### Backend

Archivo de configuración:

```text
backend/.env
```

Plantilla de referencia:

```text
backend/.env.example
```

Se deben configurar las variables requeridas por la aplicación, como:

- Conexión a la base de datos.
- Claves secretas de autenticación.
- Configuración de tokens.
- Credenciales de servicios de correo.
- Credenciales de almacenamiento de imágenes.
- Configuración de servicios externos utilizados por la aplicación.

### Frontend

El frontend utiliza variables de entorno de Vite, definidas en un archivo `.env` dentro de la carpeta `frontend`.

Las variables que deban estar disponibles en el frontend utilizan el prefijo `VITE_`.

**Importante:** Los archivos `.env` contienen información privada y no deben publicarse en GitHub. En Render, las variables se configuran desde el apartado correspondiente de cada servicio.

---

## 10. Roles y permisos

La aplicación maneja tres roles principales:

| Rol | Descripción |
|---|---|
| **Administrador** | Tiene acceso a las funciones administrativas y gestiona usuarios, empleados, roles, permisos y módulos. |
| **Empleado** | Realiza las operaciones autorizadas según los permisos asignados. |
| **Cliente** | Consulta servicios y eventos, administra su información personal y accede a sus compras, pedidos y reservas. |

### Control de acceso

El sistema implementa un mecanismo de autorización basado en roles y permisos.

- Los clientes se registran mediante el formulario público.
- Los roles privilegiados son asignados mediante la administración de usuarios.
- Los permisos determinan qué módulos y operaciones puede utilizar cada usuario.
- Se pueden asignar permisos personalizados a usuarios.
- Las operaciones protegidas se validan en el backend, además de controlar la visibilidad y disponibilidad de las opciones en el frontend.

---

## 11. Flujo de compras, pagos y reservas

Azyra Colombia separa el proceso de compra de la generación de reservas para mantener la integridad de las operaciones.

### Flujo general

```text
          SELECCIÓN DE EXPERIENCIAS
                     |
                     v
                CARRITO
                     |
                     v
              INICIO DE CHECKOUT
                     |
                     v
               PENDIENTE DE PAGO
                     |
                     v
             VERIFICACIÓN DEL PAGO
                     |
             +-------+-------+
             |               |
             v               v
          APROBADO         FALLIDO
             |               |
             v               v
        PEDIDO PAGADO    PAGO FALLIDO
             |
             v
      VALIDACIÓN DE DISPONIBILIDAD
             |
             v
       GENERACIÓN DE RESERVAS
             |
             v
       RESERVAS CONFIRMADAS
```

### Estados del pedido

| Estado | Descripción |
|---|---|
| `carrito` | El usuario está organizando sus experiencias seleccionadas. |
| `pendiente_pago` | Se inició el proceso de checkout. |
| `pagado` | El backend verificó que el pago fue aprobado. |
| `pago_fallido` | El pago no fue aprobado. |
| `cancelado` | El pedido fue cancelado. |
| `expirado` | El pedido superó el tiempo permitido para completar el proceso. |

### Regla principal de generación de reservas

Las reservas no se crean al agregar experiencias al carrito ni al iniciar el checkout.

Únicamente después de que el backend verifica un pago aprobado y valida la disponibilidad se genera el pedido pagado y se crean automáticamente las reservas correspondientes en estado confirmado.

Este flujo permite mantener separados los pedidos y las reservas, evitando generar reservas antes de que la compra haya sido aprobada.

---

## 12. API REST y documentación

El backend está desarrollado con FastAPI y expone endpoints REST para la comunicación entre el frontend y la base de datos.

La documentación de la API se genera automáticamente mediante OpenAPI y Swagger UI.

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
- Pedidos.
- Pagos.
- Funcionalidades relacionadas con el chatbot.

### Métodos HTTP

| Método | Uso |
|---|---|
| `GET` | Consultar información. |
| `POST` | Crear registros o ejecutar operaciones. |
| `PUT` | Actualizar información. |
| `PATCH` | Actualizar parcialmente, cuando el endpoint lo permite. |
| `DELETE` | Eliminar registros, cuando el endpoint lo permite. |

Los endpoints, parámetros, esquemas y respuestas pueden consultarse directamente en Swagger.

---

## 13. Seguridad

El proyecto contempla diferentes medidas de seguridad:

- Almacenamiento de contraseñas mediante hash.
- Uso de variables de entorno para credenciales y claves secretas.
- Exclusión de archivos `.env` del repositorio.
- Autenticación mediante tokens.
- Validación de permisos en el backend.
- Protección de rutas privadas en el frontend.
- Validación de datos recibidos por la API mediante esquemas.
- Restricción de operaciones administrativas según el rol y los permisos.
- Verificación del pago desde el backend antes de generar reservas.

Los archivos y carpetas `.env`, `.venv`, `node_modules` y `dist` no deben incluirse en el repositorio.

---

## 14. Despliegue

Azyra Colombia se encuentra desplegado en producción mediante Render.

Los componentes se publican de manera independiente y se comunican entre sí.

### Servicios utilizados

| Componente | Servicio |
|---|---|
| Frontend | Render Static Site |
| Backend | Render Web Service |
| Base de datos | PostgreSQL en Neon |
| Almacenamiento de imágenes | Cloudinary |

### Enlaces de producción

**Frontend – Azyra Colombia**

https://azyra-colombia-frontend.onrender.com

**Backend – API REST**

https://azyra-colombia-backend.onrender.com

**Documentación Swagger**

https://azyra-colombia-backend.onrender.com/docs

**Repositorio GitHub**

https://github.com/lineyaniris7-oss/mi_primer_proyecto_react

### Configuración de despliegue en Render

**Frontend**

| Configuración | Valor |
|---|---|
| Tipo de servicio | Static Site |
| Root Directory | `frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |

**Backend**

| Configuración | Valor |
|---|---|
| Tipo de servicio | Web Service |
| Root Directory | `backend` |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |

El frontend consume la API publicada en Render. El backend se conecta a PostgreSQL mediante las variables de entorno configuradas y utiliza Cloudinary para la gestión de imágenes.

---

## 15. Scripts auxiliares

El backend incluye scripts para realizar tareas administrativas relacionadas con la configuración inicial de la aplicación.

| Archivo | Función |
|---|---|
| `crear_admin.py` | Permite crear el usuario administrador inicial. |
| `registrar_permisos_eventos.py` | Registra los permisos correspondientes al módulo de eventos. |

Estos scripts deben ejecutarse desde la carpeta `backend`, con el entorno virtual activo y las variables de entorno correctamente configuradas.

---

## 16. Autora

**Line Yaniris Galeano Patiño**

Aprendiz SENA

Ficha 3504434 – Trimestre 03

Centro de Servicios y Gestión Empresarial

Medellín, Antioquia, Colombia.

---

**Azyra Colombia**

*Un país. Mil maravillas. Infinitas historias.*
