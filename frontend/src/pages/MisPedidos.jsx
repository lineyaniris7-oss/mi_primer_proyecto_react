
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaChevronDown,
  FaChevronUp,
  FaMagnifyingGlass,
  FaXmark,
} from "react-icons/fa6";

import { consultarMisPedidosAPI } from "../services/compraService";

const formatearPrecio = (valor) => {
  const numero = Number(valor);

  if (!Number.isFinite(numero)) {
    return "No disponible";
  }

  return numero.toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });
};

const formatearFecha = (fecha) => {
  if (!fecha) return "Fecha no disponible";

  const fechaTexto = String(fecha).slice(0, 10);
  const partes = fechaTexto.split("-");

  if (partes.length !== 3) return "Fecha no disponible";

  const [anio, mes, dia] = partes.map(Number);
  const fechaLocal = new Date(anio, mes - 1, dia);

  if (
    Number.isNaN(fechaLocal.getTime()) ||
    fechaLocal.getFullYear() !== anio ||
    fechaLocal.getMonth() !== mes - 1 ||
    fechaLocal.getDate() !== dia
  ) {
    return "Fecha no disponible";
  }

  return fechaLocal.toLocaleDateString("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const mostrarDato = (valor) =>
  valor !== null && valor !== undefined && String(valor).trim() !== ""
    ? valor
    : "No disponible";

const normalizarTexto = (valor) =>
  String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const ESTADOS = {
  pagado: "Pagado",
  pendiente_pago: "Pendiente de pago",
  pago_fallido: "Pago fallido",
  cancelado: "Cancelado",
  expirado: "Expirado",
  aprobado: "Aprobado",
  pendiente: "Pendiente",
  rechazado: "Rechazado",
  error: "Error",
  confirmada: "Confirmada",
};

const obtenerEstado = (estado) => {
  if (!estado) return "No informado";

  const estadoNormalizado = String(estado).toLowerCase();

  return ESTADOS[estadoNormalizado] || estadoNormalizado;
};

const claseEstado = (estado) => {
  const estadoNormalizado = String(estado || "").toLowerCase();

  if (
    ["pagado", "aprobado", "confirmada"].includes(estadoNormalizado)
  ) {
    return "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200";
  }

  if (
    ["pendiente", "pendiente_pago"].includes(estadoNormalizado)
  ) {
    return "bg-amber-50 text-amber-800 ring-1 ring-amber-200";
  }

  if (
    [
      "pago_fallido",
      "rechazado",
      "error",
      "cancelado",
      "expirado",
    ].includes(estadoNormalizado)
  ) {
    return "bg-red-50 text-red-800 ring-1 ring-red-200";
  }

  return "bg-gray-100 text-gray-700 ring-1 ring-gray-200";
};

function MisPedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [pedidoAbierto, setPedidoAbierto] = useState(null);
  const [intento, setIntento] = useState(0);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    let activo = true;

    const cargarPedidos = async () => {
      try {
        setCargando(true);
        setError("");

        const resultado = await consultarMisPedidosAPI();

        if (activo) {
          const lista = Array.isArray(resultado)
            ? resultado
            : Array.isArray(resultado?.pedidos)
              ? resultado.pedidos
              : [];

          setPedidos(lista);
        }
      } catch (err) {
        if (activo) {
          setError(
            err.message || "No fue posible consultar tus pedidos."
          );
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    cargarPedidos();

    return () => {
      activo = false;
    };
  }, [intento]);

  const recargarPedidos = () => {
    setIntento((actual) => actual + 1);
  };

  // Filtrar pedidos sin modificar la información original.
  const pedidosFiltrados = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    if (!termino) return pedidos;

    return pedidos.filter((pedido) => {
      const pagos = Array.isArray(pedido.pagos)
        ? pedido.pagos
        : [];

      const detalles = Array.isArray(pedido.detalles)
        ? pedido.detalles
        : [];

      const camposPedido = [
        pedido.id,
        pedido.total,
        pedido.estado,
        obtenerEstado(pedido.estado),
        pedido.nombre_cliente,
        pedido.apellido_cliente,
        pedido.tipo_documento_cliente,
        pedido.numero_documento_cliente,
        pedido.direccion_cliente,
        pedido.telefono_cliente,
        pedido.correo_cliente,
        pedido.fecha,
        pedido.fecha_creacion,
        pedido.created_at,
        ...pagos.flatMap((pago) => [
          pago.estado,
          obtenerEstado(pago.estado),
          pago.metodo,
          pago.moneda,
          pago.referencia,
        ]),
        ...detalles.flatMap((detalle) => [
          detalle.nombre_experiencia,
          detalle.tipo_experiencia,
          detalle.fecha_experiencia,
          detalle.personas,
          detalle.precio_unitario,
          detalle.subtotal,
        ]),
      ];

      return camposPedido.some((campo) =>
        normalizarTexto(campo).includes(termino)
      );
    });
  }, [pedidos, busqueda]);

  return (
    <main className="min-h-[75vh] bg-[#F5F8F5] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Encabezado */}
        <header className="mb-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-amber-600">
            Azyra Colombia
          </p>

          <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-emerald-950 sm:text-4xl">
                Mis pedidos
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600 sm:text-base">
                Aquí puedes consultar tus compras, revisar las experiencias
                adquiridas y verificar la información de cada pedido.
              </p>
            </div>

            {!cargando && !error && pedidos.length > 0 && (
              <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-emerald-100 bg-white px-4 py-2.5 shadow-sm">
                <span className="text-xl" aria-hidden="true">
                  🧾
                </span>
                <span className="text-sm font-semibold text-emerald-900">
                  {pedidos.length}{" "}
                  {pedidos.length === 1 ? "pedido" : "pedidos"}
                </span>
              </div>
            )}
          </div>
        </header>

        {/* Buscador: siempre visible */}
        <section className="mb-8 rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <label
            htmlFor="buscar-mis-pedidos"
            className="mb-2 block text-sm font-bold text-emerald-950"
          >
            Buscar pedidos
          </label>

          <div className="relative">
            <FaMagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

            <input
              id="buscar-mis-pedidos"
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Número, estado, experiencia, comprador o método de pago..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-12 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-100"
            />

            {busqueda && (
              <button
                type="button"
                onClick={() => setBusqueda("")}
                aria-label="Limpiar búsqueda"
                title="Limpiar búsqueda"
                className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <FaXmark />
              </button>
            )}
          </div>

          {!cargando && !error && (
            <p className="mt-2 text-xs text-gray-500">
              Mostrando {pedidosFiltrados.length} de {pedidos.length}{" "}
              {pedidos.length === 1 ? "pedido" : "pedidos"}.
            </p>
          )}
        </section>

        {/* Cargando */}
        {cargando && (
          <section
            className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-emerald-100 bg-white shadow-sm"
            aria-live="polite"
          >
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-800" />

            <p className="mt-5 font-bold text-emerald-950">
              Cargando tus pedidos
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Estamos consultando tu historial de compras.
            </p>
          </section>
        )}

        {/* Error */}
        {!cargando && error && (
          <section
            role="alert"
            className="rounded-3xl border border-red-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-2xl">
              ⚠️
            </div>

            <h2 className="mt-4 text-center text-xl font-extrabold text-gray-900">
              No pudimos cargar tus pedidos
            </h2>

            <p className="mx-auto mt-2 max-w-lg text-center text-sm leading-6 text-gray-600">
              {error}
            </p>

            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={recargarPedidos}
                className="rounded-xl bg-emerald-950 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 focus:outline-none focus:ring-4 focus:ring-emerald-200"
              >
                Intentar nuevamente
              </button>
            </div>
          </section>
        )}

        {/* Sin pedidos */}
        {!cargando && !error && pedidos.length === 0 && (
          <section className="rounded-3xl border border-emerald-100 bg-white px-6 py-14 text-center shadow-sm sm:px-10">
            <div
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-50 text-4xl"
              aria-hidden="true"
            >
              🧾
            </div>

            <h2 className="mt-5 text-2xl font-extrabold text-emerald-950">
              Aún no tienes compras pagadas
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-600">
              Cuando completes una compra y el pago sea aprobado,
              encontrarás aquí el resumen y los detalles de tus experiencias.
            </p>

            <p className="mx-auto mt-3 max-w-xl text-xs leading-5 text-gray-500">
              El historial actual muestra únicamente los pedidos pagados
              que devuelve el servidor.
            </p>

            <Link
              to="/servicios"
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-950 px-6 py-3 font-bold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus:ring-4 focus:ring-emerald-200"
            >
              Explorar experiencias
              <span aria-hidden="true">→</span>
            </Link>
          </section>
        )}

        {/* Sin coincidencias */}
        {!cargando &&
          !error &&
          pedidos.length > 0 &&
          pedidosFiltrados.length === 0 && (
            <section className="rounded-3xl border border-emerald-100 bg-white px-6 py-12 text-center shadow-sm">
              <FaMagnifyingGlass className="mx-auto text-3xl text-gray-300" />

              <h2 className="mt-4 text-xl font-extrabold text-emerald-950">
                No encontramos pedidos
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                No hay pedidos que coincidan con «{busqueda}».
                Intenta con otro término de búsqueda.
              </p>

              <button
                type="button"
                onClick={() => setBusqueda("")}
                className="mt-5 rounded-xl bg-emerald-950 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
              >
                Limpiar búsqueda
              </button>
            </section>
          )}

        {/* Lista de pedidos */}
        {!cargando &&
          !error &&
          pedidosFiltrados.length > 0 && (
            <section className="space-y-5" aria-label="Historial de pedidos">
              {pedidosFiltrados.map((pedido) => {
                const abierto = pedidoAbierto === pedido.id;

                const pagos = Array.isArray(pedido.pagos)
                  ? pedido.pagos
                  : [];

                const pagoActual = pagos.length
                  ? pagos[pagos.length - 1]
                  : null;

                const detalles = Array.isArray(pedido.detalles)
                  ? pedido.detalles
                  : [];

                return (
                  <article
                    key={pedido.id}
                    className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm transition hover:shadow-md"
                  >
                    {/* Resumen del pedido */}
                    <div className="p-5 sm:p-6">
                      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="grid flex-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

                          {/* Número */}
                          <div>
                            <p className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-gray-400">
                              Número de pedido
                            </p>

                            <p className="mt-1.5 text-xl font-extrabold text-emerald-950">
                              #{pedido.id}
                            </p>
                          </div>

                          {/* Total */}
                          <div>
                            <p className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-gray-400">
                              Total de la compra
                            </p>

                            <p className="mt-1.5 text-xl font-extrabold text-emerald-800">
                              {formatearPrecio(pedido.total)}
                            </p>
                          </div>

                          {/* Estados */}
                          <div className="flex flex-col items-start gap-2">
                            <p className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-gray-400">
                              Estado de la compra
                            </p>

                            <div className="flex flex-wrap gap-2">
                              <span
                                className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold ${claseEstado(
                                  pedido.estado
                                )}`}
                              >
                                Pedido: {obtenerEstado(pedido.estado)}
                              </span>

                              {pagoActual && (
                                <span
                                  className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold ${claseEstado(
                                    pagoActual.estado
                                  )}`}
                                >
                                  Pago: {obtenerEstado(pagoActual.estado)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Botón de detalle */}
                        <button
                          type="button"
                          onClick={() =>
                            setPedidoAbierto(abierto ? null : pedido.id)
                          }
                          aria-expanded={abierto}
                          aria-controls={`detalle-pedido-${pedido.id}`}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-5 py-3 text-sm font-bold text-emerald-950 transition hover:border-emerald-400 hover:bg-emerald-50 focus:outline-none focus:ring-4 focus:ring-emerald-100 lg:w-auto"
                        >
                          {abierto ? "Ocultar detalle" : "Ver detalle"}

                          {abierto ? (
                            <FaChevronUp aria-hidden="true" />
                          ) : (
                            <FaChevronDown aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Detalle desplegable */}
                    {abierto && (
                      <div
                        id={`detalle-pedido-${pedido.id}`}
                        className="border-t border-emerald-100 bg-[#FAFCFA] p-5 sm:p-6"
                      >

                        {/* Datos históricos del comprador */}
                        <section>
                          <div className="flex flex-col gap-1">
                            <h2 className="text-lg font-extrabold text-emerald-950">
                              Datos de la compra
                            </h2>

                            <p className="text-sm text-gray-500">
                              Información personal registrada al iniciar esta compra.
                            </p>
                          </div>

                          <div className="mt-5 grid gap-4 rounded-2xl border border-emerald-100 bg-white p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                Nombre
                              </p>
                              <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                                {mostrarDato(pedido.nombre_cliente)}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                Apellido
                              </p>
                              <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                                {mostrarDato(pedido.apellido_cliente)}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                Tipo de documento
                              </p>
                              <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                                {mostrarDato(pedido.tipo_documento_cliente)}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                Número de documento
                              </p>
                              <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                                {mostrarDato(pedido.numero_documento_cliente)}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                Dirección
                              </p>
                              <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                                {mostrarDato(pedido.direccion_cliente)}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                Teléfono
                              </p>
                              <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                                {mostrarDato(pedido.telefono_cliente)}
                              </p>
                            </div>

                            <div className="sm:col-span-2 lg:col-span-3">
                              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                Correo electrónico
                              </p>
                              <p className="mt-1 break-all text-sm font-semibold text-gray-800">
                                {mostrarDato(pedido.correo_cliente)}
                              </p>
                            </div>
                          </div>
                        </section>

                        {/* Experiencias del pedido */}
                        <section className="mt-7">
                          <div className="flex flex-col gap-1">
                            <h2 className="text-lg font-extrabold text-emerald-950">
                              Experiencias del pedido
                            </h2>

                            <p className="text-sm text-gray-500">
                              Resumen de los servicios incluidos en esta compra.
                            </p>
                          </div>

                          {detalles.length > 0 ? (
                            <div className="mt-5 space-y-3">
                              {detalles.map((detalle) => (
                                <div
                                  key={detalle.id}
                                  className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5"
                                >
                                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                    <div className="min-w-0 flex-1">
                                      <h3 className="font-bold text-emerald-950">
                                        {detalle.nombre_experiencia ||
                                          "Experiencia turística"}
                                      </h3>

                                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-gray-500 sm:text-sm">
                                        {detalle.tipo_experiencia && (
                                          <span className="rounded-lg bg-gray-100 px-2.5 py-1 font-medium">
                                            {detalle.tipo_experiencia}
                                          </span>
                                        )}

                                        <span>
                                          📅{" "}
                                          {formatearFecha(
                                            detalle.fecha_experiencia
                                          )}
                                        </span>

                                        <span>
                                          👥 {detalle.personas || 0}{" "}
                                          {Number(detalle.personas) === 1
                                            ? "persona"
                                            : "personas"}
                                        </span>
                                      </div>

                                      <p className="mt-2 text-xs text-gray-500">
                                        {formatearPrecio(
                                          detalle.precio_unitario
                                        )}{" "}
                                        por persona
                                      </p>
                                    </div>

                                    <div className="border-t border-gray-100 pt-3 sm:border-0 sm:pt-0 sm:text-right">
                                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400">
                                        Subtotal
                                      </p>

                                      <p className="mt-1 text-lg font-extrabold text-emerald-800">
                                        {formatearPrecio(detalle.subtotal)}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="mt-5 rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-500">
                              Este pedido no tiene detalles de experiencias
                              disponibles.
                            </p>
                          )}
                        </section>

                        {/* Información del pago */}
                        {pagoActual && (
                          <section className="mt-5 rounded-2xl border border-emerald-100 bg-white p-4 sm:p-5">
                            <h3 className="font-bold text-emerald-950">
                              Información del pago
                            </h3>

                            <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                              <div>
                                <p className="text-xs font-semibold text-gray-400">
                                  Método de pago
                                </p>

                                <p className="mt-1 font-semibold text-gray-700">
                                  {pagoActual.metodo || "No informado"}
                                </p>
                              </div>

                              <div>
                                <p className="text-xs font-semibold text-gray-400">
                                  Moneda
                                </p>

                                <p className="mt-1 font-semibold text-gray-700">
                                  {pagoActual.moneda || "No informada"}
                                </p>
                              </div>
                            </div>
                          </section>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </section>
          )}

        {/* Nota informativa */}
        {!cargando && !error && pedidos.length > 0 && (
          <p className="mt-6 text-center text-xs leading-5 text-gray-500">
            La información de tus pedidos y pagos corresponde a los datos
            registrados por Azyra.
          </p>
        )}
      </div>
    </main>
  );
}

export default MisPedidos;
