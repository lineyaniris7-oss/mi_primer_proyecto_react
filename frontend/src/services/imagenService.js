
const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

// ==========================================
// OBTENER TOKEN DE SESIÓN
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
// FUNCIÓN GENERAL PARA SUBIR IMÁGENES
// ==========================================

const subirImagenAPI = async (archivo, tipo) => {
  const token = obtenerToken();

  const formulario = new FormData();
  formulario.append("archivo", archivo);

  const respuesta = await fetch(
    `${API_URL}/${tipo}/imagenes`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      body: formulario,
    }
  );

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    throw new Error(
      datos?.detail || "No fue posible subir la imagen."
    );
  }

  return datos;
};


// ==========================================
// SUBIR IMAGEN DE EVENTO
// ==========================================

export const subirImagenEventoAPI = async (archivo) => {
  return subirImagenAPI(archivo, "eventos");
};


// ==========================================
// SUBIR IMAGEN DE SERVICIO
// ==========================================

export const subirImagenServicioAPI = async (archivo) => {
  return subirImagenAPI(archivo, "servicios");
};
