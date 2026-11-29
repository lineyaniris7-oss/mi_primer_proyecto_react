
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

// Obtener el token del administrador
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

// Consultar empleados
export const listarEmpleadosAPI = () =>
  solicitarAPI("/empleados/");

// Registrar empleado
export const crearEmpleadoAPI = (datos) =>
  solicitarAPI("/empleados/", {
    method: "POST",
    body: JSON.stringify(datos),
  });

// Desactivar empleado
export const desactivarEmpleadoAPI = (id) =>
  solicitarAPI(`/empleados/${id}/desactivar`, {
    method: "PATCH",
  });
