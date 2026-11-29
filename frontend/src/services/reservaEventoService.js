
const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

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

// Procesar respuestas del backend
const procesarRespuesta = async (respuesta) => {
  const texto = await respuesta.text();

  let datos = null;

  try {
    datos = texto ? JSON.parse(texto) : null;
  } catch {
    datos = texto;
  }

  if (!respuesta.ok) {
    const detalle = datos?.detail;

    const mensaje = Array.isArray(detalle)
      ? detalle.map((error) => {
          const campo = error.loc
            ? error.loc.join(".")
            : "Campo";

          return `${campo}: ${error.msg || "Dato inválido"}`;
        }).join(" | ")
      : typeof detalle === "string"
        ? detalle
        : `Error en la solicitud (HTTP ${respuesta.status}).`;

    throw new Error(mensaje);
  }

  return datos;
};

// Realizar solicitudes protegidas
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

  return procesarRespuesta(respuesta);
};

// Consultar todas las reservas de eventos
export const listarReservasEventosAPI = () =>
  solicitarAPI("/reservas-eventos/");

// Consultar una reserva de evento
export const obtenerReservaEventoAPI = (id) =>
  solicitarAPI(`/reservas-eventos/${id}`);

// Actualizar una reserva de evento
export const actualizarReservaEventoAPI = (id, datos) =>
  solicitarAPI(`/reservas-eventos/${id}`, {
    method: "PATCH",
    body: JSON.stringify(datos),
  });

// Cancelar una reserva de evento
export const cancelarReservaEventoAPI = (id) =>
  solicitarAPI(`/reservas-eventos/${id}/cancelar`, {
    method: "PATCH",
  });

// Consultar disponibilidad de un evento (pública)
export const consultarDisponibilidadEventoAPI = (eventoId) =>
  fetch(`${API_URL}/reservas-eventos/disponibilidad/${eventoId}`, {
    headers: {
      Accept: "application/json",
    },
  }).then(procesarRespuesta);

// Crear una reserva para un evento
export const crearReservaEventoAPI = (datos) =>
  solicitarAPI("/reservas-eventos/", {
    method: "POST",
    body: JSON.stringify(datos),
  });