
import { useEffect, useMemo, useState } from "react";
import { listarMensajesAPI } from "../../services/mensajeService";

// ICONOS SVG
function Icono({ nombre, size = 20, className = "" }) {
  const iconos = {
    mensaje: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="3" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    reloj: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 2.5 2.5L16 9" />
      </>
    ),
    buscar: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 5 5" />
      </>
    ),
    actualizar: (
      <>
        <path d="M20 7v5h-5" />
        <path d="M4 17v-5h5" />
        <path d="M5.6 9A7 7 0 0 1 18 6l2 6" />
        <path d="M18.4 15A7 7 0 0 1 6 18l-2-6" />
      </>
    ),
    flecha: <path d="M5 12h14m-6-6 6 6-6 6" />,
    comentarios: (
      <>
        <path d="M21 11.5a8.5 8.5 0 0 1-9 8.5 9 9 0 0 1-4-.9L3 21l1.9-4.8A8.5 8.5 0 1 1 21 11.5Z" />
        <path d="M8 11h.01M12 11h.01M16 11h.01" />
      </>
    ),
    soporte: (
      <>
        <path d="M4 13v-2a8 8 0 0 1 16 0v2" />
        <path d="M4 13H3a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2v-6H4Z" />
        <path d="M20 13h1a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2v-6h1Z" />
        <path d="M18 19a6 6 0 0 1-6 3" />
      </>
    ),
    bandeja: (
      <>
        <path d="M4 4h16l2 12h-6l-2 3h-4l-2-3H2L4 4Z" />
        <path d="M2 16h6l2 3h4l2-3h6" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {iconos[nombre]}
    </svg>
  );
}

function MensajesCliente() {
  const [mensajes, setMensajes] = useState([]);
  const [mensajeSeleccionado, setMensajeSeleccionado] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // CARGAR MENSAJES
  const cargarMensajes = async () => {
    try {
      setCargando(true);
      setError("");

      const datos = await listarMensajesAPI();
      const lista = datos || [];

      setMensajes(lista);

      if (mensajeSeleccionado) {
        const actualizado = lista.find(
          (mensaje) => mensaje.id === mensajeSeleccionado.id
        );

        setMensajeSeleccionado(actualizado || null);
      }
    } catch (err) {
      setError(err.message || "No fue posible cargar tus mensajes.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarMensajes();
  }, []);

  // BUSCADOR
  const mensajesFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    if (!texto) return mensajes;

    return mensajes.filter((mensaje) =>
      [mensaje.asunto, mensaje.contenido].some((valor) =>
        String(valor || "").toLowerCase().includes(texto)
      )
    );
  }, [mensajes, busqueda]);

  // FORMATEAR FECHAS
  const formatearFecha = (fecha) => {
    if (!fecha) return "Fecha no disponible";

    return new Date(fecha).toLocaleString("es-CO", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const pendientes = mensajes.filter(
    (mensaje) => mensaje.estado === "pendiente"
  ).length;

  const contestados = mensajes.filter(
    (mensaje) => mensaje.estado === "respondido"
  ).length;

  if (cargando) {
    return (
      <div className="flex min-h-[450px] flex-col items-center justify-center gap-5">
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-950 text-white">
          <Icono nombre="mensaje" size={25} />
          <span className="absolute -right-1 -top-1 h-4 w-4 animate-pulse rounded-full border-2 border-white bg-amber-400" />
        </div>

        <div className="text-center">
          <p className="font-bold text-emerald-950">
            Preparando tu bandeja
          </p>
          <p className="mt-1 text-sm text-gray-400">
            Estamos cargando tus conversaciones...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-8">
      {/* PORTADA */}
      <section className="relative isolate overflow-hidden rounded-[28px] bg-emerald-950 px-6 py-8 text-white shadow-xl shadow-emerald-950/10 sm:px-9 sm:py-10">
        <div className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full border-[35px] border-white/[0.04]" />
        <div className="absolute -bottom-28 right-32 -z-10 h-64 w-64 rounded-full bg-emerald-700/30 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
              <Icono nombre="soporte" size={14} />
              Atención al cliente
            </div>

            <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Tus conversaciones,
              <span className="block text-amber-300">
                siempre a tu alcance.
              </span>
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-emerald-100/75 sm:text-base">
              Este es tu espacio personal para consultar tus inquietudes,
              revisar las respuestas y mantenerte en contacto con el equipo
              de Azyra.
            </p>
          </div>

          <div className="hidden h-36 w-36 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] lg:flex">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-amber-400 text-emerald-950 shadow-lg shadow-black/10">
              <Icono nombre="comentarios" size={43} />
            </div>
          </div>
        </div>

        <div className="relative mt-8 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5 text-xs text-emerald-100/70">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            Tu espacio de atención Azyra
          </span>
          <span className="hidden sm:inline">•</span>
          <span>Consulta el estado de tus solicitudes</span>
        </div>
      </section>

      {/* INDICADORES */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Conversaciones
              </p>
              <p className="mt-3 text-4xl font-bold tracking-tight text-emerald-950">
                {mensajes.length.toString().padStart(2, "0")}
              </p>
              <p className="mt-2 text-xs text-gray-400">
                Total de mensajes enviados
              </p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-950 text-white">
              <Icono nombre="bandeja" size={22} />
            </div>
          </div>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-emerald-800" />
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                En revisión
              </p>
              <p className="mt-3 text-4xl font-bold tracking-tight text-amber-600">
                {pendientes.toString().padStart(2, "0")}
              </p>
              <p className="mt-2 text-xs text-gray-400">
                Pendientes de respuesta
              </p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Icono nombre="reloj" size={22} />
            </div>
          </div>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-amber-400" />
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Finalizados
              </p>
              <p className="mt-3 text-4xl font-bold tracking-tight text-emerald-700">
                {contestados.toString().padStart(2, "0")}
              </p>
              <p className="mt-2 text-xs text-gray-400">
                Mensajes contestados
              </p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCE9DF] text-emerald-800">
              <Icono nombre="check" size={22} />
            </div>
          </div>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-emerald-500" />
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* BANDEJA DE ENTRADA */}
      <section className="overflow-hidden rounded-[24px] border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:px-7">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Tu bandeja personal
              </p>
            </div>
            <h3 className="mt-2 text-xl font-bold text-emerald-950">
              Centro de mensajes
            </h3>
          </div>

          <button
            type="button"
            onClick={cargarMensajes}
            disabled={cargando}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-50"
          >
            <Icono nombre="actualizar" size={14} />
            Actualizar
          </button>
        </div>

        <div className="grid min-h-[550px] grid-cols-1 lg:grid-cols-[minmax(280px,0.85fr)_minmax(0,1.4fr)]">
          {/* HISTORIAL */}
          <div className="border-b border-gray-100 lg:border-b-0 lg:border-r">
            <div className="border-b border-gray-100 bg-[#F8FAF8] p-5">
              <div className="relative">
                <Icono
                  nombre="buscar"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  size={15}
                />
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar conversación..."
                  className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Historial
                </span>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                  {mensajesFiltrados.length} mensajes
                </span>
              </div>
            </div>

            <div className="max-h-[650px] overflow-y-auto">
              {mensajes.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
                    <Icono nombre="mensaje" size={27} />
                  </div>
                  <p className="mt-5 font-bold text-emerald-950">
                    Tu bandeja está vacía
                  </p>
                  <p className="mt-2 text-sm leading-6 text-gray-400">
                    Cuando envíes un mensaje, aparecerá aquí.
                  </p>
                </div>
              ) : mensajesFiltrados.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <Icono
                    nombre="buscar"
                    className="mx-auto text-gray-300"
                    size={28}
                  />
                  <p className="mt-4 font-semibold text-gray-600">
                    Sin resultados
                  </p>
                  <p className="mt-1 text-sm text-gray-400">
                    Prueba con otra búsqueda.
                  </p>
                </div>
              ) : (
                mensajesFiltrados.map((mensaje) => {
                  const seleccionado =
                    mensajeSeleccionado?.id === mensaje.id;

                  return (
                    <button
                      key={mensaje.id}
                      type="button"
                      onClick={() => setMensajeSeleccionado(mensaje)}
                      className={`relative block w-full border-b border-gray-100 p-5 text-left transition ${
                        seleccionado
                          ? "bg-[#EDF4EE]"
                          : "bg-white hover:bg-[#F8FAF8]"
                      }`}
                    >
                      {seleccionado && (
                        <span className="absolute bottom-0 left-0 top-0 w-1 bg-amber-400" />
                      )}

                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                              seleccionado
                                ? "bg-emerald-950 text-white"
                                : "bg-[#DCE9DF] text-emerald-800"
                            }`}
                          >
                            <Icono nombre="mensaje" size={16} />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-emerald-950">
                              {mensaje.asunto}
                            </p>
                            <p className="mt-1 text-[11px] text-gray-400">
                              {formatearFecha(mensaje.creado_en)}
                            </p>
                          </div>
                        </div>
                      </div>

                      <p className="mt-4 line-clamp-2 text-xs leading-6 text-gray-500">
                        {mensaje.contenido}
                      </p>

                      <div className="mt-4 flex items-center justify-between">
                        <span
                          className={`rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                            mensaje.estado === "pendiente"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {mensaje.estado === "pendiente"
                            ? "Pendiente"
                            : "Contestado"}
                        </span>

                        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                          {mensaje.respuestas?.length || 0} respuestas
                          <Icono nombre="flecha" size={11} />
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* CONVERSACIÓN */}
          <div className="flex min-w-0 flex-col bg-[#FAFCFA]">
            {!mensajeSeleccionado ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 py-16 text-center">
                <div className="relative flex h-24 w-24 items-center justify-center rounded-[30px] bg-emerald-950 text-white shadow-xl shadow-emerald-950/15">
                  <Icono nombre="comentarios" size={37} />
                  <span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full border-4 border-[#FAFCFA] bg-amber-400 text-emerald-950">
                    <Icono nombre="mensaje" size={12} />
                  </span>
                </div>

                <h3 className="mt-7 text-xl font-bold text-emerald-950">
                  Selecciona una conversación
                </h3>
                <p className="mt-3 max-w-sm text-sm leading-7 text-gray-400">
                  Elige un mensaje de tu historial para visualizar su contenido
                  y consultar las respuestas del equipo de atención Azyra.
                </p>
              </div>
            ) : (
              <>
                <div className="border-b border-gray-100 bg-white px-5 py-5 sm:px-7">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-950 text-white">
                      <Icono nombre="comentarios" size={18} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700">
                        Conversación seleccionada
                      </p>
                      <h3 className="mt-1 truncate font-bold text-emerald-950">
                        {mensajeSeleccionado.asunto}
                      </h3>
                    </div>

                    <span
                      className={`shrink-0 rounded-lg px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
                        mensajeSeleccionado.estado === "pendiente"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {mensajeSeleccionado.estado === "pendiente"
                        ? "Pendiente"
                        : "Contestado"}
                    </span>
                  </div>
                </div>

                <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-7">
                  <div className="flex justify-end">
                    <div className="max-w-[90%] sm:max-w-[85%]">
                      <div className="mb-2 flex items-center justify-end gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Mi mensaje
                        </span>
                      </div>

                      <div className="rounded-2xl rounded-tr-sm bg-emerald-950 p-5 text-white shadow-md shadow-emerald-950/10">
                        <p className="whitespace-pre-wrap text-sm leading-7 text-emerald-50">
                          {mensajeSeleccionado.contenido}
                        </p>
                      </div>

                      <p className="mt-2 text-right text-[10px] text-gray-400">
                        {formatearFecha(mensajeSeleccionado.creado_en)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-gray-200" />
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">
                      Respuestas
                    </span>
                    <div className="h-px flex-1 bg-gray-200" />
                  </div>

                  {mensajeSeleccionado.respuestas?.length > 0 ? (
                    mensajeSeleccionado.respuestas.map((respuesta) => (
                      <div
                        key={respuesta.id}
                        className="flex justify-start"
                      >
                        <div className="max-w-[90%] sm:max-w-[85%]">
                          <div className="mb-2 flex items-center gap-2">
                            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-400 text-xs font-black text-emerald-950">
                              A
                            </div>
                            <span className="text-xs font-bold text-emerald-950">
                              Equipo de Azyra
                            </span>
                          </div>

                          <div className="rounded-2xl rounded-tl-sm border border-emerald-100 bg-white p-5 shadow-sm">
                            <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
                              {respuesta.contenido}
                            </p>
                          </div>

                          <p className="mt-2 text-[10px] text-gray-400">
                            {formatearFecha(respuesta.creado_en)}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50/70 p-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                          <Icono nombre="reloj" size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-amber-900">
                            Estamos revisando tu mensaje
                          </p>
                          <p className="mt-1 text-xs leading-5 text-amber-800">
                            Nuestro equipo está preparando una respuesta.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {mensajeSeleccionado.estado === "respondido" && (
                    <div className="flex items-center gap-2 rounded-xl bg-emerald-100/70 px-4 py-3 text-xs font-semibold text-emerald-800">
                      <Icono nombre="check" size={15} />
                      Esta conversación ha sido respondida.
                    </div>
                  )}
                </div>

                <div className="border-t border-gray-100 bg-white px-5 py-4 sm:px-7">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DCE9DF] text-emerald-800">
                      <Icono nombre="soporte" size={16} />
                    </div>
                    <p className="text-xs leading-5 text-gray-500">
                      <span className="font-bold text-emerald-950">
                        Atención Azyra.
                      </span>{" "}
                      Aquí puedes consultar el seguimiento de tu solicitud.
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default MensajesCliente;
