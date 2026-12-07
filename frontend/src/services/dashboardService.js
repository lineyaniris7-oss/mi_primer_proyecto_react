import { obtenerSesion } from "./authService";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

// CONSULTAR ESTADÍSTICAS DEL DASHBOARD ADMINISTRATIVO
export const obtenerDashboardAdminAPI = async () => {
  const sesion = obtenerSesion();

  if (!sesion?.access_token) {
    throw new Error(
      "Debes iniciar sesión para consultar las estadísticas."
    );
  }

  const respuesta = await fetch(`${API_URL}/dashboard/admin`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${sesion.access_token}`,
      Accept: "application/json",
    },
  });

  const datos = await respuesta.json().catch(() => null);

  if (respuesta.status === 401) {
    localStorage.removeItem("sesion");
    sessionStorage.removeItem("sesion");

    throw new Error(
      "Tu sesión ha expirado. Inicia sesión nuevamente."
    );
  }

  if (!respuesta.ok) {
    throw new Error(
      datos?.detail ||
      "No fue posible cargar las estadísticas del dashboard."
    );
  }

  return datos;
};