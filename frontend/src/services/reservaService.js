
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

// Convertir el detalle del backend en un mensaje legible
const obtenerDetalleError = (datos, estado) => {
  const detalle = datos?.detail;

  if (Array.isArray(detalle)) {
    return detalle
      .map((error) => {
        const campo = error.loc
          ? error.loc.join(".")
          : "Campo";

        return `${campo}: ${error.msg || "Dato inválido"}`;
      })
      .join(" | ");
  }

  if (typeof detalle === "string") {
    return detalle;
  }

  if (detalle && typeof detalle === "object") {
    return JSON.stringify(detalle);
  }

  return datos?.message || `Error en la solicitud (HTTP ${estado}).`;
};

// Procesar las respuestas del backend
const procesarRespuesta = async (respuesta) => {
  const texto = await respuesta.text();

  let datos = null;

  try {
    datos = texto ? JSON.parse(texto) : null;
  } catch {
    datos = texto;
  }

  if (!respuesta.ok) {
    const mensaje = obtenerDetalleError(datos, respuesta.status);

    const error = new Error(mensaje);

    // Conservamos la información original para poder consultarla
    error.status = respuesta.status;
    error.data = datos;
    error.response = {
      status: respuesta.status,
      data: datos,
    };

    throw error;
  }

  return datos;
};

// Función central para realizar solicitudes protegidas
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

// Consultar disponibilidad por fecha (pública)
export const consultarDisponibilidadAPI = async (fecha) => {
  const respuesta = await fetch(
    `${API_URL}/reservas/disponibilidad/${fecha}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    }
  );

  return procesarRespuesta(respuesta);
};

// Crear reserva
export const crearReservaAPI = (datos) =>
  solicitarAPI("/reservas/", {
    method: "POST",
    body: JSON.stringify(datos),
  });

// Consultar todas las reservas
export const listarReservasAPI = () =>
  solicitarAPI("/reservas/");

// Consultar una reserva
export const obtenerReservaAPI = (id) =>
  solicitarAPI(`/reservas/${id}`);

// Actualizar una reserva
export const actualizarReservaAPI = (id, datos) =>
  solicitarAPI(`/reservas/${id}`, {
    method: "PATCH",
    body: JSON.stringify(datos),
  });

// Cancelar una reserva
export const cancelarReservaAPI = (id) =>
  solicitarAPI(`/reservas/${id}/cancelar`, {
    method: "PATCH",
  });
