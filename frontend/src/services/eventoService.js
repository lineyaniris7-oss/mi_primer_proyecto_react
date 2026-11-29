
const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

// ==========================================
// AUTENTICACIÓN
// ==========================================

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

// ==========================================
// SOLICITUDES AL BACKEND
// ==========================================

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

// Consultas públicas
const solicitarAPIPublica = (ruta) => {
  return realizarSolicitud(ruta);
};

// Consultas privadas con token
const solicitarAPI = (ruta, opciones = {}) => {
  const token = obtenerToken();

  return realizarSolicitud(ruta, {
    ...opciones,
    headers: {
      Authorization: `Bearer ${token}`,
      ...opciones.headers,
    },
  });
};

// ==========================================
// CONSULTAS PÚBLICAS
// ==========================================

export const listarEventosPublicosAPI = () => {
  return solicitarAPIPublica("/eventos/publicos/");
};

export const obtenerEventoPublicoAPI = (id) => {
  return solicitarAPIPublica(`/eventos/publicos/${id}`);
};

// ==========================================
// CONSULTAS PRIVADAS
// ==========================================

export const listarEventosAPI = () => {
  return solicitarAPI("/eventos/");
};

export const obtenerEventoAPI = (id) => {
  return solicitarAPI(`/eventos/${id}`);
};

// ==========================================
// CREAR EVENTOS
// ==========================================

export const crearEventoAPI = (datos) => {
  return solicitarAPI("/eventos/", {
    method: "POST",
    body: JSON.stringify(datos),
  });
};

// ==========================================
// ACTUALIZAR EVENTOS
// ==========================================

export const actualizarEventoAPI = (id, datos) => {
  return solicitarAPI(`/eventos/${id}`, {
    method: "PUT",
    body: JSON.stringify(datos),
  });
};

// ==========================================
// DESACTIVAR EVENTOS
// ==========================================

export const desactivarEventoAPI = (id) => {
  return solicitarAPI(`/eventos/${id}`, {
    method: "DELETE",
  });
};
