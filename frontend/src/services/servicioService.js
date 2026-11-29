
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

// Función general para comunicarse con el backend
const solicitarAPI = async (ruta, opciones = {}) => {
  const token = obtenerToken();

  return realizarSolicitud(ruta, {
    ...opciones,
    headers: {
      Authorization: `Bearer ${token}`,
      ...opciones.headers,
    },
  });
};

// Función para consultas públicas sin token
const solicitarAPIPublica = async (ruta) => {
  return realizarSolicitud(ruta);
};

// Función compartida para realizar solicitudes
const realizarSolicitud = async (ruta, opciones = {}) => {
  const respuesta = await fetch(`${API_URL}${ruta}`, {
    ...opciones,
    headers: {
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
      datos?.detail || "Ocurrió un error al procesar la solicitud."
    );
  }

  return datos;
};

// ==========================================
// CONSULTAS PUBLICAS
// ==========================================

// Listar servicios activos sin iniciar sesión
export const listarServiciosPublicosAPI = () => {
  return solicitarAPIPublica("/servicios/publicos/");
};

// Obtener un servicio activo sin iniciar sesión
export const obtenerServicioPublicoAPI = (id) => {
  return solicitarAPIPublica(`/servicios/publicos/${id}`);
};

// ==========================================
// CONSULTAS PRIVADAS
// ==========================================

// Consultar servicios
export const listarServiciosAPI = () => {
  return solicitarAPI("/servicios/");
};

// Consultar un servicio
export const obtenerServicioAPI = (id) => {
  return solicitarAPI(`/servicios/${id}`);
};

// Crear servicio
export const crearServicioAPI = (datos) => {
  return solicitarAPI("/servicios/", {
    method: "POST",
    body: JSON.stringify(datos),
  });
};

// Actualizar servicio
export const actualizarServicioAPI = (id, datos) => {
  return solicitarAPI(`/servicios/${id}`, {
    method: "PUT",
    body: JSON.stringify(datos),
  });
};

// Desactivar servicio
export const desactivarServicioAPI = (id) => {
  return solicitarAPI(`/servicios/${id}`, {
    method: "DELETE",
  });
};
