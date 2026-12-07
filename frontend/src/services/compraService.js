
import { obtenerSesion } from "./authService";
import { listarEventosPublicosAPI } from "./eventoService";
import { listarServiciosPublicosAPI } from "./servicioService";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

/* =====================================================
   AUTENTICACIÓN
===================================================== */

const obtenerToken = () => {
  const sesion = obtenerSesion();
  const token = sesion?.access_token;

  if (!token || typeof token !== "string") {
    throw new Error("Debes iniciar sesión para continuar.");
  }

  return token;
};

/* =====================================================
   MANEJO DE RESPUESTAS
===================================================== */

const interpretarRespuesta = async (respuesta) => {
  const texto = await respuesta.text();

  if (!texto) return null;

  try {
    return JSON.parse(texto);
  } catch {
    return texto;
  }
};

const obtenerMensajeError = (datos, estado) => {
  const detalle = datos?.detail ?? datos?.message ?? datos?.mensaje;

  if (Array.isArray(detalle)) {
    const mensajes = detalle
      .map((error) => {
        if (typeof error === "string") return error;

        return error?.msg || error?.message || "";
      })
      .filter(Boolean);

    if (mensajes.length) return mensajes.join(" ");
  }

  if (typeof detalle === "string" && detalle.trim()) {
    return detalle;
  }

  if (typeof datos === "string" && datos.trim()) {
    return datos;
  }

  const mensajesPorEstado = {
    400: "La solicitud contiene datos incorrectos.",
    401: "Tu sesión ha expirado. Inicia sesión nuevamente.",
    403: "No tienes permiso para realizar esta acción.",
    404: "No se encontró la información solicitada.",
    409: "La operación no pudo completarse por un conflicto de datos o disponibilidad.",
    422: "Los datos enviados no cumplen con los requisitos.",
    429: "Has realizado demasiadas solicitudes. Inténtalo más tarde.",
    500: "Ocurrió un error interno en el servidor.",
    502: "El servidor no está disponible temporalmente.",
    503: "El servicio no está disponible en este momento.",
  };

  return (
    mensajesPorEstado[estado] ||
    "No fue posible completar la solicitud. Inténtalo nuevamente."
  );
};

/* =====================================================
   SOLICITUD GENERAL A LA API
===================================================== */

const solicitarAPI = async (ruta, opciones = {}) => {
  if (typeof ruta !== "string" || !ruta.startsWith("/")) {
    throw new Error("La ruta de la solicitud no es válida.");
  }

  const token = obtenerToken();

  const headers = {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
    ...opciones.headers,
  };

  const tieneBody = opciones.body !== undefined && opciones.body !== null;

  if (tieneBody && !(opciones.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  let respuesta;

  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      headers,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new Error(
      "No se pudo conectar con el servidor. Verifica tu conexión e inténtalo nuevamente."
    );
  }

  const datos = await interpretarRespuesta(respuesta);

  if (!respuesta.ok) {
    throw new Error(
      obtenerMensajeError(datos, respuesta.status)
    );
  }

  return datos;
};

/* =====================================================
   CARRITO
===================================================== */

export const consultarCarritoAPI = () =>
  solicitarAPI("/carrito/");

export const agregarAlCarritoAPI = (datos) => {
  if (!datos || typeof datos !== "object") {
    throw new Error("Los datos del producto son inválidos.");
  }

  return solicitarAPI("/carrito/agregar", {
    method: "POST",
    body: JSON.stringify(datos),
  });
};

export const actualizarDetalleCarritoAPI = (id, datos) => {
  if (!id) {
    throw new Error("No se identificó el detalle del carrito.");
  }

  if (!datos || typeof datos !== "object") {
    throw new Error("Los datos de actualización no son válidos.");
  }

  return solicitarAPI(`/carrito/detalle/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(datos),
  });
};

export const eliminarDetalleCarritoAPI = (id) => {
  if (!id) {
    throw new Error("No se identificó el detalle que deseas eliminar.");
  }

  return solicitarAPI(`/carrito/detalle/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
};

/* =====================================================
   CHECKOUT
===================================================== */

export const iniciarCheckoutAPI = () =>
  solicitarAPI("/pedidos/checkout", {
    method: "POST",
  });

/* =====================================================
   PAGOS
===================================================== */

export const procesarPagoAPI = (pedidoId, datos) => {
  if (!pedidoId) {
    throw new Error("No se identificó el pedido que deseas pagar.");
  }

  if (!datos || typeof datos !== "object") {
    throw new Error("Los datos del pago no son válidos.");
  }

  return solicitarAPI(
    `/pedidos/${encodeURIComponent(pedidoId)}/pagar`,
    {
      method: "POST",
      body: JSON.stringify(datos),
    }
  );
};

/* =====================================================
   PEDIDOS DEL CLIENTE
===================================================== */

export const consultarMisPedidosAPI = () =>
  solicitarAPI("/pedidos/mis-pedidos");

export const consultarMiPedidoAPI = (pedidoId) => {
  if (!pedidoId) {
    throw new Error("No se identificó el pedido solicitado.");
  }

  return solicitarAPI(
    `/pedidos/mis-pedidos/${encodeURIComponent(pedidoId)}`
  );
};

/* =====================================================
   CONSULTAR ESTADO ACTUAL DEL PAGO
===================================================== */

export const consultarEstadoPagoAPI = (pedidoId) => {
  if (!pedidoId) {
    throw new Error("No se identificó el pedido que deseas consultar.");
  }

  return solicitarAPI(
    `/pedidos/mis-pedidos/${encodeURIComponent(pedidoId)}/estado`
  );
};

/* =====================================================
   GESTIÓN DE PEDIDOS
===================================================== */

export const consultarPedidosGestionAPI = () =>
  solicitarAPI("/pedidos/");

/* =====================================================
   INFORMACIÓN DEL CATÁLOGO
===================================================== */

const obtenerCatalogoPorTipo = async (tipo) => {
  switch (tipo) {
    case "servicio":
      return listarServiciosPublicosAPI();

    case "evento":
      return listarEventosPublicosAPI();

    default:
      throw new Error(
        `El tipo de experiencia "${tipo}" no es válido.`
      );
  }
};

/**
 * Completa los detalles del carrito con la información
 * pública de servicios y eventos.
 *
 * No modifica los datos originales recibidos.
 */
export const agregarCatalogoCarrito = async (detalles) => {
  if (!Array.isArray(detalles)) {
    throw new Error("La lista de experiencias no es válida.");
  }

  if (detalles.length === 0) {
    return [];
  }

  const tipos = [
    ...new Set(
      detalles.map((detalle) => detalle.tipo_experiencia)
    ),
  ];

  const catalogos = await Promise.all(
    tipos.map(async (tipo) => {
      const experiencias = await obtenerCatalogoPorTipo(tipo);

      const lista = Array.isArray(experiencias)
        ? experiencias
        : Array.isArray(experiencias?.data)
          ? experiencias.data
          : Array.isArray(experiencias?.servicios)
            ? experiencias.servicios
            : Array.isArray(experiencias?.eventos)
              ? experiencias.eventos
              : [];

      return [
        tipo,
        new Map(
          lista.map((experiencia) => [
            Number(experiencia.id),
            experiencia,
          ])
        ),
      ];
    })
  );

  const catalogosPorTipo = new Map(catalogos);

  return detalles.map((detalle) => {
    const tipo = detalle.tipo_experiencia;

    const identificador =
      tipo === "servicio"
        ? detalle.servicio_id
        : tipo === "evento"
          ? detalle.evento_id
          : null;

    const experiencia = catalogosPorTipo
      .get(tipo)
      ?.get(Number(identificador));

    return {
      ...detalle,
      descripcion:
        experiencia?.descripcion || detalle.descripcion || "",
      imagen:
        experiencia?.imagen ||
        experiencia?.imagenes?.[0] ||
        detalle.imagen ||
        "",
    };
  });
};
