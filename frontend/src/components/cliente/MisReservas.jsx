import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  listarReservasAPI,
  cancelarReservaAPI,
} from "../../services/reservaService";

import {
  listarReservasEventosAPI,
  cancelarReservaEventoAPI,
} from "../../services/reservaEventoService";

import { listarServiciosAPI } from "../../services/servicioService";

// ICONOS SVG
function Icono({ nombre, size = 20, className = "" }) {
  const iconos = {
    calendario: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18" />
        <path d="m9 16 2 2 4-4" />
      </>
    ),
    usuarios: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    ubicacion: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    cancelar: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m9 9 6 6m0-6-6 6" />
      </>
    ),
    actualizar: (
      <>
        <path d="M20 7v5h-5M4 17v-5h5" />
        <path d="M5.6 9a7 7 0 0 1 11.5-2L20 12M4 12l2.9 5a7 7 0 0 0 11.5-2" />
      </>
    ),
    explorar: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="m16.2 7.8-2.5 6-6 2.5 2.5-6 6-2.5Z" />
      </>
    ),
    buscar: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    servicio: (
      <>
        <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z" />
        <path d="M9 21v-8h6v8" />
      </>
    ),
    evento: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18M8 15h2m4 0h2" />
      </>
    ),
    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 2.5 2.5L16 9" />
      </>
    ),
    reloj: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    flecha: <path d="m9 18 6-6-6-6" />,
    maleta: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18m-12 0v2m6-2v2" />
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

function MisReservas() {
  const [reservas, setReservas] = useState([]);
  const [reservasEventos, setReservasEventos] = useState([]);
  const [servicios, setServicios] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [cancelando, setCancelando] = useState(null);

  const [filtro, setFiltro] = useState("Todas");
  const [busqueda, setBusqueda] = useState("");

  // CARGAR RESERVAS Y SERVICIOS
  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError("");

    const [
      resultadoReservas,
      resultadoEventos,
      resultadoServicios,
    ] = await Promise.allSettled([
      listarReservasAPI(),
      listarReservasEventosAPI(),
      listarServiciosAPI(),
    ]);

    const errores = [];

    if (resultadoReservas.status === "fulfilled") {
      setReservas(resultadoReservas.value || []);
    } else {
      setReservas([]);
      errores.push("No se pudieron cargar las reservas de servicios.");
      console.error(resultadoReservas.reason);
    }

    if (resultadoEventos.status === "fulfilled") {
      setReservasEventos(resultadoEventos.value || []);
    } else {
      setReservasEventos([]);
      errores.push("No se pudieron cargar las reservas de eventos.");
      console.error(resultadoEventos.reason);
    }

    if (resultadoServicios.status === "fulfilled") {
      setServicios(resultadoServicios.value || []);
    } else {
      setServicios([]);
      console.error(resultadoServicios.reason);
    }

    if (errores.length > 0) {
      setError(errores.join(" "));
    }

    setCargando(false);
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  // CANCELAR RESERVA
  const cancelarReserva = async (tipo, id) => {
    const confirmar = window.confirm(
      "¿Estás seguro de que deseas cancelar esta reserva?"
    );

    if (!confirmar) return;

    const identificador = `${tipo}-${id}`;

    try {
      setCancelando(identificador);
      setError("");

      if (tipo === "evento") {
        await cancelarReservaEventoAPI(id);
      } else {
        await cancelarReservaAPI(id);
      }

      await cargarDatos();
    } catch (err) {
      setError(err.message || "No se pudo cancelar la reserva.");
    } finally {
      setCancelando(null);
    }
  };

  // OBTENER NOMBRE DEL SERVICIO
  const obtenerNombreServicio = (servicioId) => {
    const servicio = servicios.find(
      (item) => item.id === servicioId
    );

    return servicio?.nombre || `Servicio #${servicioId}`;
  };

  // FORMATEAR FECHAS
  const formatearFecha = (fecha) => {
    if (!fecha) return "Fecha no disponible";

    const fechaLocal = new Date(`${fecha}T00:00:00`);

    if (Number.isNaN(fechaLocal.getTime())) {
      return "Fecha no disponible";
    }

    return fechaLocal.toLocaleDateString("es-CO", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // ORDENAR POR FECHA DE CREACIÓN
  const obtenerTiempoCreacion = (fecha) => {
    if (!fecha) return null;

    const tiempo = new Date(fecha).getTime();

    return Number.isNaN(tiempo) ? null : tiempo;
  };

  // ESTILO DEL ESTADO
  const colorEstado = (estado) => {
    switch (estado?.toLowerCase()) {
      case "confirmada":
        return "border-emerald-200 bg-emerald-50 text-emerald-800";

      case "cancelada":
        return "border-red-200 bg-red-50 text-red-700";

      default:
        return "border-amber-200 bg-amber-50 text-amber-800";
    }
  };

  // UNIFICAR RESERVAS
  const reservasUnificadas = [
    ...reservas.map((reserva) => ({
      ...reserva,
      tipo: "servicio",
      nombre:
        reserva.nombre_servicio ||
        obtenerNombreServicio(reserva.servicio_id),
      fecha: reserva.fecha_reserva,
    })),

    ...reservasEventos.map((reserva) => ({
      ...reserva,
      tipo: "evento",
      nombre: reserva.nombre_evento,
      fecha: reserva.fecha_evento,
    })),
  ].sort((a, b) => {
    const tiempoA = obtenerTiempoCreacion(a.creado_en);
    const tiempoB = obtenerTiempoCreacion(b.creado_en);

    if (tiempoA === null && tiempoB === null) return 0;
    if (tiempoA === null) return 1;
    if (tiempoB === null) return -1;

    return tiempoB - tiempoA;
  });

  // FILTRAR Y BUSCAR
  const reservasFiltradas = reservasUnificadas.filter((reserva) => {
    const coincideFiltro =
      filtro === "Todas" ||
      (filtro === "Servicios" && reserva.tipo === "servicio") ||
      (filtro === "Eventos" && reserva.tipo === "evento");

    const textoBusqueda = busqueda.trim().toLocaleLowerCase("es");

    const contenidoReserva = [
      reserva.nombre,
      reserva.id,
      reserva.estado,
      reserva.tipo,
      reserva.fecha,
      formatearFecha(reserva.fecha),
    ]
      .join(" ")
      .toLocaleLowerCase("es");

    const coincideBusqueda =
      textoBusqueda === "" ||
      contenidoReserva.includes(textoBusqueda);

    return coincideFiltro && coincideBusqueda;
  });

  // INDICADORES
  const totalReservas = reservasUnificadas.length;

  const totalServicios = reservasUnificadas.filter(
    (reserva) => reserva.tipo === "servicio"
  ).length;

  const totalEventos = reservasUnificadas.filter(
    (reserva) => reserva.tipo === "evento"
  ).length;

  const confirmadas = reservasUnificadas.filter(
    (reserva) => reserva.estado?.toLowerCase() === "confirmada"
  ).length;

  if (cargando) {
    return (
      <div className="flex min-h-[450px] flex-col items-center justify-center gap-5">
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-950 text-white">
          <Icono nombre="calendario" size={27} />

          <span className="absolute -right-1 -top-1 h-4 w-4 animate-pulse rounded-full border-2 border-white bg-amber-400" />
        </div>

        <div className="text-center">
          <p className="font-bold text-emerald-950">
            Preparando tus reservas
          </p>

          <p className="mt-1 text-sm text-gray-400">
            Estamos consultando tus experiencias...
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
              <Icono nombre="maleta" size={14} />
              Mi espacio de viajes
            </div>

            <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Cada reserva,
              <span className="block text-amber-300">
                una nueva experiencia.
              </span>
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-emerald-100/75 sm:text-base">
              Consulta tus reservas de servicios y eventos turísticos.
              Mantén el seguimiento de tus experiencias y organiza
              tus próximos destinos con Azyra.
            </p>
          </div>

          <div className="hidden h-36 w-36 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] lg:flex">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-amber-400 text-emerald-950 shadow-lg shadow-black/10">
              <Icono nombre="calendario" size={43} />
            </div>
          </div>
        </div>

        <div className="relative mt-8 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5 text-xs text-emerald-100/70">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            Tu historial de reservas
          </span>

          <span className="hidden sm:inline">•</span>

          <span>Todos tus planes en un solo lugar</span>
        </div>
      </section>

      {/* INDICADORES */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        {/* TOTAL */}
        <div className="relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Mis reservas
              </p>

              <p className="mt-3 text-4xl font-bold tracking-tight text-emerald-950">
                {totalReservas.toString().padStart(2, "0")}
              </p>

              <p className="mt-2 text-xs text-gray-400">
                Total de experiencias reservadas
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-950 text-white">
              <Icono nombre="calendario" size={23} />
            </div>
          </div>

          <div className="absolute bottom-0 left-0 h-1 w-full bg-emerald-800" />
        </div>

        {/* SERVICIOS */}
        <div className="relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Servicios
              </p>

              <p className="mt-3 text-4xl font-bold tracking-tight text-emerald-700">
                {totalServicios.toString().padStart(2, "0")}
              </p>

              <p className="mt-2 text-xs text-gray-400">
                Reservas de servicios turísticos
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCE9DF] text-emerald-800">
              <Icono nombre="ubicacion" size={23} />
            </div>
          </div>

          <div className="absolute bottom-0 left-0 h-1 w-full bg-emerald-500" />
        </div>

        {/* EVENTOS */}
        <div className="relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Eventos
              </p>

              <p className="mt-3 text-4xl font-bold tracking-tight text-amber-600">
                {totalEventos.toString().padStart(2, "0")}
              </p>

              <p className="mt-2 text-xs text-gray-400">
                Reservas de eventos turísticos
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Icono nombre="evento" size={23} />
            </div>
          </div>

          <div className="absolute bottom-0 left-0 h-1 w-full bg-amber-400" />
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* HISTORIAL DE RESERVAS */}
      <section className="overflow-hidden rounded-[24px] border border-gray-200 bg-white shadow-sm">

        {/* ENCABEZADO */}
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:px-7">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-400" />

              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Tu historial personal
              </p>
            </div>

            <h3 className="mt-2 text-xl font-bold text-emerald-950">
              Centro de reservas
            </h3>

            <p className="mt-1 text-sm text-gray-400">
              Administra y consulta tus experiencias.
            </p>
          </div>

          <button
            type="button"
            onClick={cargarDatos}
            disabled={cargando}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-50"
          >
            <Icono nombre="actualizar" size={16} />
            Actualizar
          </button>
        </div>

        <div className="space-y-5 p-5 sm:p-7">

          {/* BUSCADOR */}
          <div className="relative">
            <Icono
              nombre="buscar"
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre, número de reserva o estado..."
              className="w-full rounded-xl border border-gray-200 bg-[#FAFCFA] py-3.5 pl-11 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-emerald-700 focus:bg-white focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          {/* FILTROS */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-2">
              {["Todas", "Servicios", "Eventos"].map((opcion) => (
                <button
                  key={opcion}
                  type="button"
                  onClick={() => setFiltro(opcion)}
                  className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                    filtro === opcion
                      ? "bg-emerald-950 text-white shadow-sm"
                      : "border border-gray-200 bg-white text-gray-600 hover:border-emerald-200 hover:bg-[#F5F8F5]"
                  }`}
                >
                  {opcion}
                </button>
              ))}
            </div>

            <span className="text-xs font-semibold text-gray-400">
              {reservasFiltradas.length} resultados encontrados
            </span>
          </div>

          {/* LISTA */}
          {reservasFiltradas.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-[#FAFCFA] px-6 py-16 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-[#DCE9DF] text-emerald-800">
                <Icono nombre="calendario" size={35} />
              </div>

              <h3 className="mt-5 text-xl font-bold text-emerald-950">
                {reservasUnificadas.length === 0
                  ? "Todavía no tienes reservas"
                  : "No encontramos reservas"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                {reservasUnificadas.length === 0
                  ? "Explora nuestro sitio web y descubre las experiencias turísticas disponibles."
                  : "Prueba con otro término de búsqueda o cambia el filtro seleccionado."}
              </p>

              {reservasUnificadas.length === 0 && (
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <Link
                    to="/servicios"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-950 px-5 py-3 text-sm font-bold text-white no-underline transition hover:bg-emerald-800"
                  >
                    <Icono nombre="explorar" size={17} />
                    Explorar servicios
                  </Link>

                  <Link
                    to="/eventos"
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-800 px-5 py-3 text-sm font-bold text-emerald-800 no-underline transition hover:bg-emerald-50"
                  >
                    <Icono nombre="calendario" size={17} />
                    Explorar eventos
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              {reservasFiltradas.map((reserva) => {
                const esEvento = reserva.tipo === "evento";
                const identificador = `${reserva.tipo}-${reserva.id}`;

                return (
                  <article
                    key={identificador}
                    className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
                  >
                    {/* INDICADOR SUPERIOR */}
                    <div
                      className={`absolute left-0 top-0 h-1 w-full ${
                        esEvento ? "bg-amber-400" : "bg-emerald-700"
                      }`}
                    />

                    <div className="p-5 sm:p-6">

                      {/* ENCABEZADO DE TARJETA */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                              esEvento
                                ? "bg-amber-50 text-amber-700"
                                : "bg-[#DCE9DF] text-emerald-800"
                            }`}
                          >
                            <Icono
                              nombre={esEvento ? "evento" : "servicio"}
                              size={21}
                            />
                          </div>

                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">
                              Reserva #{reserva.id}
                            </p>

                            <h3 className="mt-1 break-words text-base font-bold text-emerald-950">
                              {reserva.nombre ||
                                (esEvento
                                  ? "Evento turístico"
                                  : "Servicio turístico")}
                            </h3>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 rounded-lg px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
                            esEvento
                              ? "bg-amber-50 text-amber-800"
                              : "bg-emerald-50 text-emerald-800"
                          }`}
                        >
                          {esEvento ? "Evento" : "Servicio"}
                        </span>
                      </div>

                      {/* ESTADO */}
                      <div className="mt-5 flex items-center justify-between border-b border-gray-100 pb-4">
                        <span className="text-xs font-semibold text-gray-400">
                          Estado de la reserva
                        </span>

                        <span
                          className={`rounded-lg border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${colorEstado(
                            reserva.estado
                          )}`}
                        >
                          {reserva.estado || "Pendiente"}
                        </span>
                      </div>

                      {/* INFORMACIÓN */}
                      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="flex items-start gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F8F5] text-emerald-800">
                            <Icono nombre="calendario" size={17} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                              Fecha
                            </p>

                            <p className="mt-1 text-sm font-semibold text-emerald-950">
                              {formatearFecha(reserva.fecha)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F8F5] text-emerald-800">
                            <Icono nombre="usuarios" size={17} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                              Participantes
                            </p>

                            <p className="mt-1 text-sm font-semibold text-emerald-950">
                              {reserva.personas}{" "}
                              {reserva.personas === 1
                                ? "persona"
                                : "personas"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 sm:col-span-2">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F8F5] text-emerald-800">
                            <Icono nombre="ubicacion" size={17} />
                          </div>

                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                              Tipo de experiencia
                            </p>

                            <p className="mt-1 text-sm font-semibold text-emerald-950">
                              {esEvento
                                ? "Evento turístico"
                                : "Servicio turístico"}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* CANCELAR */}
                      {reserva.estado?.toLowerCase() !== "cancelada" && (
                        <div className="mt-6 border-t border-gray-100 pt-5">
                          <button
                            type="button"
                            onClick={() =>
                              cancelarReserva(reserva.tipo, reserva.id)
                            }
                            disabled={cancelando === identificador}
                            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-bold text-red-600 transition hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Icono nombre="cancelar" size={17} />

                            {cancelando === identificador
                              ? "Cancelando reserva..."
                              : "Cancelar reserva"}
                          </button>
                        </div>
                      )}

                      {reserva.estado?.toLowerCase() === "cancelada" && (
                        <div className="mt-6 flex items-center gap-2 rounded-xl bg-gray-50 px-4 py-3 text-xs font-semibold text-gray-500">
                          <Icono nombre="cancelar" size={16} />
                          Esta reserva fue cancelada.
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default MisReservas;