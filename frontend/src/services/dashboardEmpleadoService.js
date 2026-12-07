
import { obtenerSesion } from "./authService";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

// OBTENER DASHBOARD DEL EMPLEADO
export const obtenerDashboardEmpleadoAPI = async () => {
  const sesion = obtenerSesion();

  if (!sesion?.access_token) {
    throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
  }

  const respuesta = await fetch(`${API_URL}/dashboard/empleado`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${sesion.access_token}`,
      "Content-Type": "application/json",
    },
  });

  const datos = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    throw new Error(
      datos.detail || "No fue posible cargar el dashboard del empleado."
    );
  }

  return datos;
};
