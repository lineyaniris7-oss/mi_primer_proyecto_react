
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaMinus,
  FaPlus,
  FaTrash,
  FaCalendarDays,
  FaUsers,
  FaTag,
  FaChevronDown,
  FaMagnifyingGlass,
  FaXmark,
} from "react-icons/fa6";

import {
  agregarCatalogoCarrito,
  actualizarDetalleCarritoAPI,
  consultarCarritoAPI,
  eliminarDetalleCarritoAPI,
} from "../services/compraService";

const formatearPrecio = (valor) =>
  Number(valor || 0).toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });

const formatearFecha = (fecha) => {
  if (!fecha) return "Fecha por confirmar";

  const fechaValida = new Date(`${fecha}T00:00:00`);

  if (Number.isNaN(fechaValida.getTime())) {
    return "Fecha por confirmar";
  }

  return fechaValida.toLocaleDateString("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const normalizarTexto = (valor) =>
  String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

function Carrito() {
  const navigate = useNavigate();

  const [carrito, setCarrito] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [mutacion, setMutacion] = useState(null);
  const [error, setError] = useState("");
  const [errorCatalogo, setErrorCatalogo] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [abiertos, setAbiertos] = useState({});

  const alternarDetalles = (id) => {
    setAbiertos((actual) => ({
      ...actual,
      [id]: !actual[id],
    }));
  };

  useEffect(() => {
    let activo = true;

    const cargarCarrito = async () => {
      try {
        setCargando(true);
        setError("");

        const respuesta = await consultarCarritoAPI();

        if (!activo) return;

        setCarrito(respuesta);

        try {
          const detalles = await agregarCatalogoCarrito(
            respuesta.detalles || []
          );

          if (activo) {
            setCarrito((actual) => ({ ...actual, detalles }));
          }
        } catch {
          if (activo) {
            setErrorCatalogo(
              "No se pudieron cargar algunas imágenes o descripciones. Los valores del carrito siguen siendo los del servidor."
            );
          }
        }
      } catch (err) {
        if (activo) {
          setError(err.message || "No fue posible cargar el carrito.");
        }
      } finally {
        if (activo) setCargando(false);
      }
    };

    cargarCarrito();

    return () => {
      activo = false;
    };
  }, []);

  const actualizarCarrito = async (detalle, personas) => {
    setError("");
    setMutacion(detalle.id);

    try {
      const respuesta = await actualizarDetalleCarritoAPI(detalle.id, {
        personas,
      });

      setCarrito(respuesta);
      setErrorCatalogo("");

      try {
        const detalles = await agregarCatalogoCarrito(
          respuesta.detalles || []
        );

        setCarrito((actual) => ({ ...actual, detalles }));
      } catch {
        setErrorCatalogo(
          "No se pudieron actualizar algunas imágenes o descripciones."
        );
      }
    } catch (err) {
      setError(err.message || "No fue posible actualizar la cantidad.");
    } finally {
      setMutacion(null);
    }
  };

  const eliminarDetalle = async (detalle) => {
    if (
      !window.confirm(
        `¿Eliminar "${detalle.nombre_experiencia}" del carrito?`
      )
    ) {
      return;
    }

    setError("");
    setMutacion(detalle.id);

    try {
      const respuesta = await eliminarDetalleCarritoAPI(detalle.id);

      setCarrito(respuesta);
      setErrorCatalogo("");

      try {
        const detalles = await agregarCatalogoCarrito(
          respuesta.detalles || []
        );

        setCarrito((actual) => ({ ...actual, detalles }));
      } catch {
        setErrorCatalogo(
          "No se pudieron actualizar algunas imágenes o descripciones."
        );
      }
    } catch (err) {
      setError(err.message || "No fue posible eliminar esta experiencia.");
    } finally {
      setMutacion(null);
    }
  };

  // Datos y filtros del carrito.
  const detalles = carrito?.detalles || [];
  const cantidadExperiencias = detalles.length;

  const cantidadPersonas = detalles.reduce(
    (total, detalle) => total + Number(detalle.personas || 0),
    0
  );

  const detallesFiltrados = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    if (!termino) return detalles;

    return detalles.filter((detalle) => {
      const campos = [
        detalle.nombre_experiencia,
        detalle.descripcion,
        detalle.tipo_experiencia,
      ];

      return campos.some((campo) =>
        normalizarTexto(campo).includes(termino)
      );
    });
  }, [detalles, busqueda]);

  if (cargando) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F5F8F5] px-5">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-800" />
          </div>

          <h2 className="mt-5 text-lg font-bold text-emerald-950">
            Preparando tu carrito
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Estamos organizando tus experiencias...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[75vh] bg-[#F5F8F5] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/servicios"
          className="group inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-900 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50"
        >
          <FaArrowLeft className="transition-transform group-hover:-translate-x-1" />
          Continuar explorando
        </Link>

        {/* Encabezado */}
        <section className="mt-8 flex flex-col justify-between gap-5 border-b border-emerald-100 pb-7 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-600">
              AZYRA COLOMBIA
            </p>

            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-emerald-950 sm:text-4xl">
              Tu carrito
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500 sm:text-base">
              Tus próximas experiencias comienzan aquí. Revisa los detalles
              antes de continuar con tu compra.
            </p>
          </div>

          {detalles.length > 0 && (
            <div className="flex flex-wrap gap-3">
              <div className="min-w-28 rounded-xl border border-emerald-100 bg-white px-4 py-3 shadow-sm">
                <p className="text-xs text-gray-500">Experiencias</p>
                <p className="mt-1 text-lg font-bold text-emerald-950">
                  {cantidadExperiencias}
                </p>
              </div>

              <div className="min-w-28 rounded-xl border border-emerald-100 bg-white px-4 py-3 shadow-sm">
                <p className="text-xs text-gray-500">Personas</p>
                <p className="mt-1 text-lg font-bold text-emerald-950">
                  {cantidadPersonas}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Mensajes */}
        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span className="text-lg">⚠️</span>
            <p>{error}</p>
          </div>
        )}

        {errorCatalogo && (
          <div
            role="status"
            className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
          >
            <span className="text-lg">ℹ️</span>
            <p>{errorCatalogo}</p>
          </div>
        )}

        {/* Buscador: siempre visible, incluso con el carrito vacío */}
        <section className="mt-7 rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <label
            htmlFor="buscar-carrito"
            className="mb-2 block text-sm font-bold text-emerald-950"
          >
            Buscar experiencias
          </label>

          <div className="relative">
            <FaMagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

            <input
              id="buscar-carrito"
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Nombre, descripción o tipo de experiencia..."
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

          <p className="mt-2 text-xs text-gray-500">
            Mostrando {detallesFiltrados.length} de {cantidadExperiencias} experiencias.
          </p>
        </section>

        {/* Carrito vacío */}
        {detalles.length === 0 ? (
          <section className="mt-7 overflow-hidden rounded-3xl border border-emerald-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 text-5xl">
              🧭
            </div>

            <h2 className="mt-6 text-2xl font-extrabold text-emerald-950">
              Tu carrito está vacío
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500 sm:text-base">
              Todavía no tienes experiencias seleccionadas. Descubre los
              servicios y eventos que Azyra tiene preparados para ti.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/servicios"
                className="rounded-xl bg-emerald-950 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-800"
              >
                Explorar servicios
              </Link>

              <Link
                to="/eventos"
                className="rounded-xl border border-emerald-200 bg-white px-6 py-3 text-sm font-bold text-emerald-900 transition hover:bg-emerald-50"
              >
                Descubrir eventos
              </Link>
            </div>
          </section>
        ) : (
          <div className="mt-8 grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_360px]">
            {/* Lista de experiencias */}
            <section className="min-w-0 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-emerald-950">
                    Experiencias seleccionadas
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Revisa cada detalle de tu selección.
                  </p>
                </div>

                <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800">
                  {cantidadExperiencias}{" "}
                  {cantidadExperiencias === 1 ? "artículo" : "artículos"}
                </span>
              </div>

              {detallesFiltrados.length === 0 ? (
                <div className="rounded-2xl border border-emerald-100 bg-white px-6 py-12 text-center shadow-sm">
                  <FaMagnifyingGlass className="mx-auto text-3xl text-gray-300" />

                  <h3 className="mt-3 text-lg font-bold text-emerald-950">
                    No encontramos experiencias
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    No hay experiencias que coincidan con «{busqueda}».
                  </p>

                  <button
                    type="button"
                    onClick={() => setBusqueda("")}
                    className="mt-4 rounded-xl bg-emerald-950 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
                  >
                    Limpiar búsqueda
                  </button>
                </div>
              ) : (
                detallesFiltrados.map((detalle) => {
                  const abierto = Boolean(abiertos[detalle.id]);
                  const panelId = `detalles-${detalle.id}`;

                  return (
                    <article
                      key={detalle.id}
                      className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm transition duration-300 hover:shadow-md"
                    >
                      {/* Parte superior */}
                      <div className="flex items-start gap-4 p-4 sm:gap-5 sm:p-5">
                        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#E5EEE7] sm:h-28 sm:w-28">
                          {detalle.imagen ? (
                            <img
                              src={detalle.imagen}
                              alt={detalle.nombre_experiencia}
                              loading="lazy"
                              className="absolute inset-0 !h-full !w-full !max-w-none !object-cover"
                            />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-emerald-50 to-emerald-100 text-4xl">
                              🌄
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                            <FaTag size={9} />
                            {detalle.tipo_experiencia || "Experiencia"}
                          </span>

                          <h3 className="mt-2 text-base font-extrabold leading-snug text-emerald-950 sm:text-lg">
                            {detalle.nombre_experiencia}
                          </h3>

                          <p className="mt-1 text-sm text-gray-500">
                            {formatearPrecio(detalle.precio_unitario)}{" "}
                            <span className="text-xs">por persona</span>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => eliminarDetalle(detalle)}
                          disabled={mutacion !== null}
                          aria-label={`Eliminar ${detalle.nombre_experiencia}`}
                          title="Eliminar del carrito"
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-red-500 transition hover:border-red-200 hover:bg-red-100 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <FaTrash size={14} />
                        </button>
                      </div>

                      {/* Cantidad y subtotal */}
                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-emerald-100 bg-[#FCFDFC] px-4 py-4 sm:px-5">
                        <div>
                          <div className="flex items-center gap-3">
                            <div className="inline-flex items-center gap-1 rounded-xl border border-emerald-100 bg-white p-1">
                              <button
                                type="button"
                                onClick={() =>
                                  actualizarCarrito(
                                    detalle,
                                    Number(detalle.personas) - 1
                                  )
                                }
                                disabled={
                                  mutacion !== null ||
                                  Number(detalle.personas) <= 1
                                }
                                aria-label="Disminuir cantidad de personas"
                                title="Disminuir"
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-emerald-900 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                <FaMinus size={11} />
                              </button>

                              <span
                                className="min-w-7 text-center text-sm font-extrabold text-emerald-950"
                                aria-live="polite"
                              >
                                {detalle.personas}
                              </span>

                              <button
                                type="button"
                                onClick={() =>
                                  actualizarCarrito(
                                    detalle,
                                    Number(detalle.personas) + 1
                                  )
                                }
                                disabled={mutacion !== null}
                                aria-label="Aumentar cantidad de personas"
                                title="Aumentar"
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-emerald-900 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                <FaPlus size={11} />
                              </button>
                            </div>

                            <span className="flex items-center gap-1.5 text-xs text-gray-500">
                              <FaUsers className="text-emerald-700" />
                              {Number(detalle.personas) === 1
                                ? "1 persona"
                                : `${detalle.personas} personas`}
                            </span>
                          </div>

                          {mutacion === detalle.id && (
                            <p
                              role="status"
                              className="mt-2 text-xs font-semibold text-emerald-700"
                            >
                              Actualizando carrito...
                            </p>
                          )}
                        </div>

                        <div className="text-right">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                            Subtotal
                          </p>
                          <p className="text-xl font-extrabold tracking-tight text-emerald-950 sm:text-2xl">
                            {formatearPrecio(detalle.subtotal)}
                          </p>
                        </div>
                      </div>

                      {/* Botón del desplegable */}
                      <button
                        type="button"
                        onClick={() => alternarDetalles(detalle.id)}
                        aria-expanded={abierto}
                        aria-controls={panelId}
                        className="flex w-full items-center justify-between gap-2 border-t border-emerald-100 px-4 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50 sm:px-5"
                      >
                        {abierto ? "Ocultar detalles" : "Ver detalles"}
                        <FaChevronDown
                          size={12}
                          className={`transition-transform duration-300 ${
                            abierto ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {/* Contenido desplegable */}
                      <div
                        id={panelId}
                        className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                          abierto ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="space-y-4 border-t border-emerald-100 px-4 py-4 sm:px-5">
                            {detalle.descripcion && (
                              <p className="text-sm leading-6 text-gray-500">
                                {detalle.descripcion}
                              </p>
                            )}

                            <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-[#F7FAF7] px-4 py-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-800 shadow-sm">
                                <FaCalendarDays size={16} />
                              </div>

                              <div className="min-w-0">
                                <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                                  Fecha de la experiencia
                                </p>
                                <p className="mt-1 text-sm font-bold capitalize text-emerald-950">
                                  {formatearFecha(detalle.fecha_reserva)}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </section>

            {/* Resumen de compra */}
            <aside className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm lg:sticky lg:top-24">
              <div className="bg-emerald-950 px-6 py-5">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-200">
                  Azyra Colombia
                </p>

                <h2 className="mt-1 text-xl font-extrabold text-white">
                  Resumen de compra
                </h2>

                <p className="mt-1 text-sm text-emerald-100/80">
                  Revisa tu selección antes de continuar.
                </p>
              </div>

              <div className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Experiencias</span>
                    <span className="font-semibold text-emerald-950">
                      {cantidadExperiencias}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Personas</span>
                    <span className="font-semibold text-emerald-950">
                      {cantidadPersonas}
                    </span>
                  </div>
                </div>

                <div className="my-6 border-t border-dashed border-emerald-200" />

                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-600">
                      Total de tu compra
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Valor en pesos colombianos
                    </p>
                  </div>

                  <p className="text-2xl font-extrabold tracking-tight text-emerald-900">
                    {formatearPrecio(carrito?.total)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/checkout")}
                  disabled={!detalles.length || mutacion !== null}
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-950 px-5 py-4 text-sm font-extrabold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Finalizar compra
                  <span aria-hidden="true">→</span>
                </button>

                <Link
                  to="/eventos"
                  className="mt-3 flex w-full items-center justify-center rounded-xl border border-emerald-100 px-5 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50"
                >
                  Seguir explorando
                </Link>

                <div className="mt-6 flex items-start gap-3 rounded-xl bg-[#F5F8F5] p-3">
                  <span className="text-lg" aria-hidden="true">
                    🔒
                  </span>

                  <p className="text-xs leading-5 text-gray-500">
                    El total y los subtotales son calculados por Azyra y se
                    volverán a validar al iniciar el checkout.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

export default Carrito;
