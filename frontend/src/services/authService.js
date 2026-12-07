
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

// NORMALIZAR MENSAJES DE ERROR DEL BACKEND
const obtenerMensajeError = (detalle, mensajePredeterminado) => {
  if (!detalle) return mensajePredeterminado;

  if (typeof detalle === "string") return detalle;

  if (Array.isArray(detalle)) {
    return detalle
      .map((error) => {
        if (typeof error === "string") return error;
        return error.msg || error.message || JSON.stringify(error);
      })
      .join(" ");
  }

  if (typeof detalle === "object") {
    return (
      detalle.msg ||
      detalle.message ||
      detalle.mensaje ||
      JSON.stringify(detalle)
    );
  }

  return mensajePredeterminado;
};

// LEER RESPUESTA DEL BACKEND
const leerRespuesta = async (respuesta, mensajePredeterminado) => {
  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    throw new Error(
      obtenerMensajeError(datos?.detail, mensajePredeterminado)
    );
  }

  return datos;
};

// REGISTRAR CLIENTE
export const registrarUsuarioAPI = async (datosRegistro) => {
  const respuesta = await fetch(`${API_URL}/auth/registro`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(datosRegistro),
  });

  return leerRespuesta(
    respuesta,
    "No fue posible registrar la cuenta."
  );
};

// INICIAR SESIÓN
export const iniciarSesionAPI = async (correo, contrasena, recordarme) => {
  const respuesta = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      correo,
      contrasena,
    }),
  });

  const datos = await leerRespuesta(
    respuesta,
    "Correo o contraseña incorrectos."
  );

  const almacenamiento = recordarme ? localStorage : sessionStorage;

  localStorage.removeItem("sesion");
  sessionStorage.removeItem("sesion");

  almacenamiento.setItem("sesion", JSON.stringify(datos));

  // Avisar que se inició una sesión
  window.dispatchEvent(new Event("auth-change"));

  return datos;
};

// OBTENER LA SESIÓN GUARDADA
export const obtenerSesion = () => {
  try {
    const sesion =
      localStorage.getItem("sesion") ||
      sessionStorage.getItem("sesion");

    return sesion ? JSON.parse(sesion) : null;
  } catch {
    return null;
  }
};

// CONSULTAR LOS DATOS DEL USUARIO EN EL BACKEND
export const obtenerUsuarioActualAPI = async () => {
  const sesion = obtenerSesion();

  if (!sesion?.access_token) {
    return null;
  }

  const respuesta = await fetch(`${API_URL}/auth/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${sesion.access_token}`,
      Accept: "application/json",
    },
  });

  if (respuesta.status === 401) {
    localStorage.removeItem("sesion");
    sessionStorage.removeItem("sesion");

    // Avisar que la sesión dejó de ser válida
    window.dispatchEvent(new Event("auth-change"));

    throw new Error(
      "Tu sesión ha expirado. Inicia sesión nuevamente."
    );
  }

  const datos = await leerRespuesta(
    respuesta,
    "No se pudieron obtener los datos del usuario."
  );

  // UNIFICAR EL CAMPO DEL NOMBRE
  return {
    ...datos,
    nombre: datos?.nombre_completo || datos?.nombre || "",
  };
};

// ACTUALIZAR LOS DATOS DEL USUARIO
export const actualizarDatosUsuarioAPI = async (datos) => {
  const sesion = obtenerSesion();

  if (!sesion?.access_token) {
    throw new Error(
      "Debes iniciar sesión para actualizar tus datos."
    );
  }

  const respuesta = await fetch(`${API_URL}/auth/me`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${sesion.access_token}`,
    },
    body: JSON.stringify(datos),
  });

  const usuarioActualizado = await leerRespuesta(
    respuesta,
    "No fue posible actualizar tus datos."
  );

  const nuevaSesion = {
    ...sesion,
    usuario: {
      ...sesion.usuario,
      id: usuarioActualizado.id,
      correo: usuarioActualizado.correo,
      nombre:
        usuarioActualizado.nombre_completo ||
        usuarioActualizado.nombre ||
        "",
      rol: usuarioActualizado.rol,
    },
  };

  if (localStorage.getItem("sesion")) {
    localStorage.setItem("sesion", JSON.stringify(nuevaSesion));
  } else {
    sessionStorage.setItem("sesion", JSON.stringify(nuevaSesion));
  }

  return usuarioActualizado;
};

// SOLICITAR RECUPERACIÓN DE CONTRASEÑA
export const solicitarRecuperacionAPI = async (correo) => {
  console.log("SOLICITANDO RECUPERACIÓN:", correo);

  const respuesta = await fetch(
    `${API_URL}/auth/solicitar-recuperacion`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ correo }),
    }
  );

  const datos = await leerRespuesta(
    respuesta,
    "No fue posible solicitar la recuperación."
  );

  console.log("RESPUESTA DE RECUPERACIÓN:", datos);

  return datos;
};

// RESTABLECER CONTRASEÑA
export const restablecerContrasenaAPI = async (
  token,
  nuevaContrasena
) => {
  console.log("SOLICITANDO RESTABLECIMIENTO DE CONTRASEÑA");

  const respuesta = await fetch(
    `${API_URL}/auth/restablecer-contrasena`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        token,
        nueva_contrasena: nuevaContrasena,
      }),
    }
  );

  const datos = await leerRespuesta(
    respuesta,
    "No fue posible restablecer la contraseña."
  );

  console.log("RESPUESTA AL RESTABLECER:", datos);

  return datos;
};

// CONSULTAR LOS PERMISOS EFECTIVOS DEL USUARIO AUTENTICADO
export const obtenerMisPermisosAPI = async () => {
  const sesion = obtenerSesion();

  if (!sesion?.access_token) {
    throw new Error(
      "Debes iniciar sesión para consultar tus permisos."
    );
  }

  const respuesta = await fetch(`${API_URL}/auth/mis-permisos`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${sesion.access_token}`,
      Accept: "application/json",
    },
  });

  if (respuesta.status === 401) {
    localStorage.removeItem("sesion");
    sessionStorage.removeItem("sesion");

    // Avisar que la sesión dejó de ser válida
    window.dispatchEvent(new Event("auth-change"));

    throw new Error(
      "Tu sesión ha expirado. Inicia sesión nuevamente."
    );
  }

  return leerRespuesta(
    respuesta,
    "No fue posible consultar tus permisos."
  );
};
