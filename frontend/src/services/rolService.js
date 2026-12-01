
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

// Obtener el token de la sesión
const obtenerToken = () => {
  const sesion =
    localStorage.getItem("sesion") ||
    sessionStorage.getItem("sesion");

  if (!sesion) {
    throw new Error("Debes iniciar sesión nuevamente.");
  }

  const datos = JSON.parse(sesion);

  if (!datos.access_token) {
    throw new Error("No se encontró el token de acceso.");
  }

  return datos.access_token;
};

// Realizar solicitudes al backend
const solicitarAPI = async (ruta, opciones = {}) => {
  const token = obtenerToken();

  const respuesta = await fetch(`${API_URL}${ruta}`, {
    ...opciones,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      ...(opciones.body && {
        "Content-Type": "application/json",
      }),
      ...opciones.headers,
    },
  });

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    throw new Error(
      datos?.detail || "No se pudo procesar la solicitud."
    );
  }

  return datos;
};

// Consultar todos los roles
export const listarRolesAPI = () =>
  solicitarAPI("/roles/");

// Crear un rol
export const crearRolAPI = (datos) =>
  solicitarAPI("/roles/", {
    method: "POST",
    body: JSON.stringify(datos),
  });

// Actualizar un rol
export const actualizarRolAPI = (id, datos) =>
  solicitarAPI(`/roles/${id}`, {
    method: "PATCH",
    body: JSON.stringify(datos),
  });

// Activar o desactivar un rol
export const cambiarEstadoRolAPI = (id, activo) =>
  solicitarAPI(`/roles/${id}/estado`, {
    method: "PATCH",
    body: JSON.stringify({ activo }),
  });

// Consultar todos los permisos disponibles
export const listarPermisosAPI = () =>
  solicitarAPI("/roles/permisos");

// Crear un permiso
export const crearPermisoAPI = (datos) =>
  solicitarAPI("/roles/permisos", {
    method: "POST",
    body: JSON.stringify(datos),
  });

// Asignar permisos a un rol
export const asignarPermisosRolAPI = (rolId, permisosIds) =>
  solicitarAPI(`/roles/${rolId}/permisos`, {
    method: "PUT",
    body: JSON.stringify({
      permisos_ids: permisosIds,
    }),
  });
