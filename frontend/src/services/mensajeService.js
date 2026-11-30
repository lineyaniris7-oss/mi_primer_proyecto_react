
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

// OBTENER TOKEN DE SESIÓN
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


// PROCESAR ERRORES DEL BACKEND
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


// PROCESAR RESPUESTA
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


// SOLICITUDES PROTEGIDAS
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


// LISTAR MENSAJES
export const listarMensajesAPI = () =>
  solicitarAPI("/mensajes/");


// CONSULTAR UN MENSAJE
export const obtenerMensajeAPI = (id) =>
  solicitarAPI(`/mensajes/${id}`);


// ENVIAR MENSAJE
export const crearMensajeAPI = (datos) =>
  solicitarAPI("/mensajes/", {
    method: "POST",
    body: JSON.stringify(datos),
  });


// RESPONDER MENSAJE
export const responderMensajeAPI = (id, datos) =>
  solicitarAPI(`/mensajes/${id}/respuestas`, {
    method: "POST",
    body: JSON.stringify(datos),
  });


// ELIMINAR MENSAJE (SOLO ADMINISTRADOR)
export const eliminarMensajeAPI = (id) =>
  solicitarAPI(`/mensajes/${id}`, {
    method: "DELETE",
  });


// ELIMINAR RESPUESTA (SOLO ADMINISTRADOR)
export const eliminarRespuestaAPI = (mensajeId, respuestaId) =>
  solicitarAPI(
    `/mensajes/${mensajeId}/respuestas/${respuestaId}`,
    {
      method: "DELETE",
    }
  );
