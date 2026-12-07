
import { obtenerSesion } from "./authService";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

// ENVIAR PREGUNTA AL CHATBOT
export const preguntarChatbotAPI = async (pregunta) => {
  const sesion = obtenerSesion();

  if (!sesion?.access_token) {
    throw new Error("Debes iniciar sesión para utilizar el asistente.");
  }

  const respuesta = await fetch(`${API_URL}/chatbot/preguntar`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${sesion.access_token}`,
    },
    body: JSON.stringify({ pregunta }),
  });

  const datos = await respuesta.json().catch(() => null);

  // SESIÓN EXPIRADA
  if (respuesta.status === 401) {
    localStorage.removeItem("sesion");
    sessionStorage.removeItem("sesion");

    window.dispatchEvent(new Event("auth-change"));

    throw new Error(
      "Tu sesión ha expirado. Inicia sesión nuevamente."
    );
  }

  // OTROS ERRORES DEL BACKEND
  if (!respuesta.ok) {
    const detalle = datos?.detail;

    let mensaje = "No fue posible comunicarse con el asistente.";

    if (typeof detalle === "string") {
      mensaje = detalle;
    } else if (Array.isArray(detalle)) {
      mensaje = detalle
        .map((error) => error.msg || error.message || "Error de validación")
        .join(" ");
    } else if (detalle && typeof detalle === "object") {
      mensaje =
        detalle.msg ||
        detalle.message ||
        detalle.mensaje ||
        mensaje;
    }

    throw new Error(mensaje);
  }

  if (!datos?.respuesta) {
    throw new Error("El asistente no devolvió una respuesta válida.");
  }

  return datos.respuesta;
};
