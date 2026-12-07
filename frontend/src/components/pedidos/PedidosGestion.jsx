
import { useEffect, useMemo, useState } from "react";
import {
  FaChevronDown,
  FaChevronUp,
  FaMagnifyingGlass,
} from "react-icons/fa6";

import { obtenerMisPermisosAPI } from "../../services/authService";
import { consultarPedidosGestionAPI } from "../../services/compraService";

const ESTADOS = {
  carrito: "Carrito",
  pendiente_pago: "Pendiente de pago",
  pagado: "Pagado",
  pago_fallido: "Pago fallido",
  cancelado: "Cancelado",
  expirado: "Expirado",
  pendiente: "Pendiente",
  aprobado: "Aprobado",
  rechazado: "Rechazado",
  error: "Error",
};

const claseEstado = (estado) => {
  if (["pagado", "aprobado", "confirmada"].includes(estado)) {
    return "bg-emerald-100 text-emerald-800";
  }

  if (["pendiente", "pendiente_pago", "carrito"].includes(estado)) {
    return "bg-amber-100 text-amber-900";
  }

  if (
    [
      "pago_fallido",
      "rechazado",
      "error",
      "cancelado",
      "expirado",
    ].includes(estado)
  ) {
    return "bg-red-100 text-red-800";
  }

  return "bg-gray-100 text-gray-700";
};

const formatearPrecio = (valor) =>
  Number(valor).toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });

const formatearFecha = (fecha) =>
  new Date(`${fecha}T00:00:00`).toLocaleDateString("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const mostrarDato = (valor) =>
  valor !== null && valor !== undefined && String(valor).trim() !== ""
    ? valor
    : "No disponible";

// Normaliza el texto para buscar sin distinguir tildes ni mayúsculas.
const normalizarTexto = (valor) =>
  String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

function PedidosGestion() {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [sinPermiso, setSinPermiso] = useState(false);
  const [pedidoAbierto, setPedidoAbierto] = useState(null);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    let activo = true;

    const cargarPedidos = async () => {
      try {
        setCargando(true);
        setError("");

        const permisos = await obtenerMisPermisosAPI();

        const puedeLeerPedidos =
          Array.isArray(permisos) &&
          permisos.some(
            (permiso) =>
              permiso.modulo === "pedidos" &&
              permiso.accion === "leer" &&
              permiso.permitido === true,
          );

        if (!activo) return;

        if (!puedeLeerPedidos) {
          setSinPermiso(true);
          return;
        }

        setSinPermiso(false);

        const resultado = await consultarPedidosGestionAPI();

        if (activo) {
          setPedidos(Array.isArray(resultado) ? resultado : []);
        }
      } catch (err) {
        if (activo) {
          setError(
            err.message || "No fue posible consultar los pedidos.",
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
  }, []);

  // Filtrar pedidos según el texto ingresado.
  const pedidosFiltrados = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    if (!termino) return pedidos;

    return pedidos.filter((pedido) => {
      const pagos = pedido.pagos || [];
      const detalles = pedido.detalles || [];

      const nombreCompleto = [
        pedido.nombre_cliente,
        pedido.apellido_cliente,
      ]
        .filter(Boolean)
        .join(" ");

      const datosPedido = [
        pedido.id,
        nombreCompleto,
        pedido.nombre_cliente,
        pedido.apellido_cliente,
        pedido.tipo_documento_cliente,
        pedido.numero_documento_cliente,
        pedido.direccion_cliente,
        pedido.telefono_cliente,
        pedido.correo_cliente,
        pedido.estado,
        ESTADOS[pedido.estado],
        ...pagos.flatMap((pago) => [
          pago.id,
          pago.metodo,
          pago.estado,
          ESTADOS[pago.estado],
          pago.referencia_proveedor,
        ]),
        ...detalles.flatMap((detalle) => [
          detalle.nombre_experiencia,
          detalle.tipo_experiencia,
        ]),
      ];

      return datosPedido.some((dato) =>
        normalizarTexto(dato).includes(termino),
      );
    });
  }, [pedidos, busqueda]);

  return (
    <section className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-600">
          Azyra Colombia
        </p>

        <h1 className="mt-2 text-3xl font-extrabold text-emerald-950">
          Pedidos
        </h1>

        <p className="mt-2 text-gray-600">
          Consulta los pedidos disponibles para tu rol y permisos.
        </p>
      </header>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {sinPermiso && !cargando ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm leading-6 text-amber-950">
          Tu cuenta no tiene el permiso <strong>pedidos:leer</strong>.
          Solicita que se habilite desde la configuración de permisos.
        </div>
      ) : cargando ? (
        <div className="flex min-h-56 items-center justify-center rounded-2xl border border-emerald-100 bg-white">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-800" />

            <p className="mt-4 font-semibold text-emerald-950">
              Cargando pedidos...
            </p>
          </div>
        </div>
      ) : pedidos.length === 0 ? (
        <div className="rounded-2xl border border-emerald-100 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-bold text-emerald-950">
            No hay pedidos para mostrar
          </h2>
        </div>
      ) : (
        <div className="space-y-4">
          {/* BUSCADOR DE PEDIDOS */}
          <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
            <label
              htmlFor="buscar-pedidos"
              className="mb-2 block text-sm font-bold text-emerald-950"
            >
              Buscar pedidos
            </label>

            <div className="relative">
              <FaMagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

              <input
                id="buscar-pedidos"
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Número, cliente, correo, documento, experiencia o estado..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Mostrando {pedidosFiltrados.length} de {pedidos.length} pedidos.
            </p>
          </div>

          {pedidosFiltrados.length === 0 ? (
            <div className="rounded-2xl border border-emerald-100 bg-white p-8 text-center shadow-sm">
              <FaMagnifyingGlass className="mx-auto text-3xl text-gray-300" />

              <h2 className="mt-3 text-lg font-bold text-emerald-950">
                No encontramos pedidos
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                No hay pedidos que coincidan con «{busqueda}».
              </p>

              <button
                type="button"
                onClick={() => setBusqueda("")}
                className="mt-4 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-900"
              >
                Limpiar búsqueda
              </button>
            </div>
          ) : (
            pedidosFiltrados.map((pedido) => {
              const abierto = pedidoAbierto === pedido.id;
              const pagos = pedido.pagos || [];

              return (
                <article
                  key={pedido.id}
                  className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm"
                >
                  <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                    <div className="grid flex-1 gap-4 sm:grid-cols-4">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
                          Pedido
                        </p>

                        <p className="mt-1 text-lg font-extrabold text-emerald-950">
                          #{pedido.id}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
                          Cliente
                        </p>

                        <p className="mt-1 font-semibold text-emerald-950">
                          {[pedido.nombre_cliente, pedido.apellido_cliente]
                            .filter(Boolean)
                            .join(" ") || "Nombre no disponible"}
                        </p>

                        <p className="mt-1 break-all text-sm text-gray-600">
                          <span className="font-semibold">Correo:</span>{" "}
                          {mostrarDato(pedido.correo_cliente)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
                          Total
                        </p>

                        <p className="mt-1 font-bold text-emerald-950">
                          {formatearPrecio(pedido.total)}
                        </p>
                      </div>

                      <div className="flex flex-wrap content-start gap-2">
                        <span
                          className={`inline-flex h-fit rounded-full px-3 py-1 text-xs font-bold ${claseEstado(
                            pedido.estado,
                          )}`}
                        >
                          Pedido: {ESTADOS[pedido.estado] || pedido.estado}
                        </span>

                        {pagos.map((pago) => (
                          <span
                            key={pago.id}
                            className={`inline-flex h-fit rounded-full px-3 py-1 text-xs font-bold ${claseEstado(
                              pago.estado,
                            )}`}
                          >
                            Pago: {ESTADOS[pago.estado] || pago.estado}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setPedidoAbierto(abierto ? null : pedido.id)
                      }
                      aria-expanded={abierto}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 px-4 py-2.5 text-sm font-bold text-emerald-900 transition hover:bg-emerald-50"
                    >
                      {abierto ? "Ocultar detalle" : "Ver detalle"}
                      {abierto ? <FaChevronUp /> : <FaChevronDown />}
                    </button>
                  </div>

                  {abierto && (
                    <div className="border-t border-gray-100 bg-[#FAFCFA] p-5 sm:p-6">
                      {/* DATOS HISTÓRICOS DEL COMPRADOR */}
                      <section>
                        <h2 className="font-bold text-emerald-950">
                          Datos del comprador
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                          Información registrada al iniciar la compra.
                        </p>

                        <div className="mt-4 grid gap-4 rounded-xl border border-emerald-100 bg-white p-4 sm:grid-cols-2 lg:grid-cols-3">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                              Nombre
                            </p>
                            <p className="mt-1 break-words text-sm font-medium text-gray-800">
                              {mostrarDato(pedido.nombre_cliente)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                              Apellido
                            </p>
                            <p className="mt-1 break-words text-sm font-medium text-gray-800">
                              {mostrarDato(pedido.apellido_cliente)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                              Tipo de documento
                            </p>
                            <p className="mt-1 break-words text-sm font-medium text-gray-800">
                              {mostrarDato(pedido.tipo_documento_cliente)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                              Número de documento
                            </p>
                            <p className="mt-1 break-words text-sm font-medium text-gray-800">
                              {mostrarDato(pedido.numero_documento_cliente)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                              Dirección
                            </p>
                            <p className="mt-1 break-words text-sm font-medium text-gray-800">
                              {mostrarDato(pedido.direccion_cliente)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                              Teléfono
                            </p>
                            <p className="mt-1 break-words text-sm font-medium text-gray-800">
                              {mostrarDato(pedido.telefono_cliente)}
                            </p>
                          </div>

                          <div className="sm:col-span-2 lg:col-span-3">
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                              Correo electrónico
                            </p>
                            <p className="mt-1 break-all text-sm font-medium text-gray-800">
                              {mostrarDato(pedido.correo_cliente)}
                            </p>
                          </div>
                        </div>
                      </section>

                      {/* EXPERIENCIAS DEL PEDIDO */}
                      <section className="mt-7">
                        <h2 className="font-bold text-emerald-950">
                          Experiencias
                        </h2>

                        {pedido.detalles?.length > 0 ? (
                          <div className="mt-4 divide-y divide-gray-200">
                            {pedido.detalles.map((detalle) => (
                              <div
                                key={detalle.id}
                                className="grid gap-2 py-4 first:pt-0 sm:grid-cols-[1fr_auto] sm:items-center"
                              >
                                <div>
                                  <p className="font-semibold text-emerald-950">
                                    {detalle.nombre_experiencia}
                                  </p>

                                  <p className="mt-1 text-sm text-gray-600">
                                    {detalle.tipo_experiencia} ·{" "}
                                    {formatearFecha(
                                      detalle.fecha_experiencia,
                                    )}{" "}
                                    · {detalle.personas} personas
                                  </p>

                                  <p className="mt-1 text-xs text-gray-500">
                                    {formatearPrecio(
                                      detalle.precio_unitario,
                                    )}{" "}
                                    por persona
                                  </p>
                                </div>

                                <p className="font-bold text-emerald-800">
                                  {formatearPrecio(detalle.subtotal)}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-3 text-sm text-gray-500">
                            Este pedido no tiene experiencias registradas.
                          </p>
                        )}
                      </section>

                      {/* INFORMACIÓN DE LOS PAGOS */}
                      {pagos.length > 0 && (
                        <section className="mt-4 border-t border-gray-200 pt-4">
                          <h2 className="font-bold text-emerald-950">
                            Información de pagos
                          </h2>

                          <div className="mt-2 space-y-2 text-xs text-gray-500">
                            {pagos.map((pago) => (
                              <p key={pago.id}>
                                Pago #{pago.id}:{" "}
                                {pago.metodo || "Método no informado"} ·{" "}
                                {pago.moneda} · {pago.estado}
                              </p>
                            ))}
                          </div>
                        </section>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}
    </section>
  );
}

export default PedidosGestion;
