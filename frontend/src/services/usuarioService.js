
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

// Consultar usuarios
export const listarUsuariosAPI = () =>
  solicitarAPI("/usuarios/");

// Crear usuario desde el panel administrativo
export const crearUsuarioAPI = (datos) =>
  solicitarAPI("/usuarios/", {
    method: "POST",
    body: JSON.stringify(datos),
  });

// Cambiar estado de un usuario
export const cambiarEstadoUsuarioAPI = (id, activo) =>
  solicitarAPI(`/usuarios/${id}/estado`, {
    method: "PATCH",
    body: JSON.stringify({ activo }),
  });

// Cambiar rol de un usuario
export const cambiarRolUsuarioAPI = (id, rol) =>
  solicitarAPI(`/usuarios/${id}/rol`, {
    method: "PATCH",
    body: JSON.stringify({ rol }),
  });

// Eliminar un usuario
export const eliminarUsuarioAPI = (id) =>
  solicitarAPI(`/usuarios/${id}`, {
    method: "DELETE",
  });

// Consultar permisos individuales de un usuario
export const listarPermisosUsuarioAPI = (id) =>
  solicitarAPI(`/usuarios/${id}/permisos`);

// Conceder o denegar un permiso individual
export const actualizarPermisoUsuarioAPI = (
  usuarioId,
  permisoId,
  permitido
) =>
  solicitarAPI(`/usuarios/${usuarioId}/permisos`, {
    method: "PUT",
    body: JSON.stringify({
      permiso_id: permisoId,
      permitido,
    }),
  });

// Restaurar el permiso heredado del rol
export const restaurarPermisoUsuarioAPI = (
  usuarioId,
  permisoId
) =>
  solicitarAPI(
    `/usuarios/${usuarioId}/permisos/${permisoId}`,
    {
      method: "DELETE",
    }
  );
