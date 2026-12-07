
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  listarReservasAPI,
} from "../../services/reservaService";

import {
  listarReservasEventosAPI,
} from "../../services/reservaEventoService";

import {
  listarServiciosAPI,
} from "../../services/servicioService";

// ICONOS SVG
function Icono({ nombre, size = 22, className = "" }) {
  const iconos = {
    destino: (
      <>
        <path d="m3 20 6-16 6 16" />
        <path d="m9 12 3-3 3 3" />
        <path d="M15 20h6" />
        <path d="M5 15h8" />
      </>
    ),
    calendario: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
        <path d="m9 16 2 2 4-4" />
      </>
    ),
    explorar: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="m16.2 7.8-2.7 5.7-5.7 2.7 2.7-5.7 5.7-2.7Z" />
      </>
    ),
    flecha: (
      <>
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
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
    evento: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18" />
      </>
    ),
    servicio: (
      <>
        <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z" />
        <path d="M9 21v-8h6v8" />
      </>
    ),
    maleta: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" />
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

function ResumenCliente({ usuario, onVerReservas }) {
  const [reservas, setReservas] = useState([]);
  const [reservasEventos, setReservasEventos] = useState([]);
  const [servicios, setServicios] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const nombre = usuario?.nombre || "viajero";

  // CARGAR INFORMACIÓN DEL CLIENTE
  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError("");

    const resultados = await Promise.allSettled([
      listarReservasAPI(),
      listarReservasEventosAPI(),
      listarServiciosAPI(),
    ]);

    const errores = [];

    if (resultados[0].status === "fulfilled") {
      setReservas(resultados[0].value || []);
    } else {
      setReservas([]);
      errores.push("No se pudieron cargar tus reservas de servicios.");
    }

    if (resultados[1].status === "fulfilled") {
      setReservasEventos(resultados[1].value || []);
    } else {
      setReservasEventos([]);
      errores.push("No se pudieron cargar tus reservas de eventos.");
    }

    if (resultados[2].status === "fulfilled") {
      setServicios(resultados[2].value || []);
    } else {
      setServicios([]);
    }

    if (errores.length > 0) {
      setError(errores.join(" "));
    }

    setCargando(false);
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  // OBTENER NOMBRE DEL SERVICIO
  const obtenerNombreServicio = (servicioId) => {
    const servicio = servicios.find(
      (item) => item.id === servicioId
    );

    return servicio?.nombre || `Servicio #${servicioId}`;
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
      nombre: reserva.nombre_evento || "Evento turístico",
      fecha: reserva.fecha_evento,
    })),
  ];

  // INDICADORES
  const totalReservas = reservasUnificadas.length;

  const pendientes = reservasUnificadas.filter(
    (reserva) => reserva.estado?.toLowerCase() === "pendiente"
  ).length;

  const confirmadas = reservasUnificadas.filter(
    (reserva) => reserva.estado?.toLowerCase() === "confirmada"
  ).length;

  const canceladas = reservasUnificadas.filter(
    (reserva) => reserva.estado?.toLowerCase() === "cancelada"
  ).length;

  const totalServicios = reservasUnificadas.filter(
    (reserva) => reserva.tipo === "servicio"
  ).length;

  const totalEventos = reservasUnificadas.filter(
    (reserva) => reserva.tipo === "evento"
  ).length;

  // FECHA ACTUAL SIN PROBLEMAS DE ZONA HORARIA
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  // PRÓXIMAS EXPERIENCIAS
  const proximasExperiencias = reservasUnificadas
    .filter((reserva) => {
      if (
        reserva.estado?.toLowerCase() === "cancelada" ||
        !reserva.fecha
      ) {
        return false;
      }

      const fecha = new Date(`${reserva.fecha}T00:00:00`);

      return !Number.isNaN(fecha.getTime()) && fecha >= hoy;
    })
    .sort((a, b) => {
      return (
        new Date(`${a.fecha}T00:00:00`) -
        new Date(`${b.fecha}T00:00:00`)
      );
    })
    .slice(0, 4);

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

  // ESTILO DEL ESTADO
  const colorEstado = (estado) => {
    switch (estado?.toLowerCase()) {
      case "confirmada":
        return "bg-emerald-50 text-emerald-800 border-emerald-200";

      case "cancelada":
        return "bg-red-50 text-red-700 border-red-200";

      default:
        return "bg-amber-50 text-amber-800 border-amber-200";
    }
  };

  // CARGANDO
  if (cargando) {
    return (
      <div className="flex min-h-[450px] flex-col items-center justify-center gap-5">
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-950 text-white">
          <Icono nombre="calendario" size={27} />

          <span className="absolute -right-1 -top-1 h-4 w-4 animate-pulse rounded-full border-2 border-white bg-amber-400" />
        </div>

        <div className="text-center">
          <p className="font-bold text-emerald-950">
            Preparando tu espacio Azyra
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

      {/* BIENVENIDA */}
      <section className="flex flex-col gap-2">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
          Mi espacio Azyra
        </span>

        <h2 className="text-2xl font-bold text-gray-800 sm:text-3xl">
          ¡Bienvenido, {nombre}!
        </h2>

        <p className="max-w-2xl text-sm leading-relaxed text-gray-500 sm:text-base">
          Tu próxima aventura comienza aquí. Consulta tus reservas,
          descubre nuevos destinos y administra tu cuenta.
        </p>
      </section>

      {/* PORTADA */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 p-7 text-white shadow-lg sm:p-9">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />

        <div className="pointer-events-none absolute -bottom-24 right-24 h-52 w-52 rounded-full bg-amber-400/10 blur-2xl" />

        <div className="relative z-10 flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-200">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
              Turismo para descubrir
            </span>

            <h3 className="mt-5 text-3xl font-extrabold leading-tight sm:text-4xl">
              Explora Colombia,
              <span className="block text-amber-300">
                vive cada destino.
              </span>
            </h3>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-emerald-50 sm:text-base">
              Con Azyra puedes descubrir lugares increíbles, conocer
              experiencias y organizar tus próximas aventuras por Colombia.
            </p>

            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-3 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-950 no-underline shadow-sm transition hover:-translate-y-0.5 hover:bg-amber-50"
            >
              <Icono nombre="explorar" size={19} />
              Explorar el sitio web
              <Icono nombre="flecha" size={17} />
            </Link>
          </div>

          <div className="relative hidden h-36 w-36 shrink-0 items-center justify-center rounded-[32px] border border-amber-200/20 bg-white/10 text-amber-300 shadow-inner sm:flex">
            <Icono nombre="destino" size={76} />

            <div className="absolute -bottom-3 -right-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400 text-emerald-950 shadow-lg">
              <Icono nombre="explorar" size={25} />
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5 text-xs text-emerald-100">
          <span className="font-semibold tracking-wide">
            AZYRA COLOMBIA
          </span>

          <span>Descubre. Explora. Disfruta.</span>
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center"
        >
          <p>{error}</p>

          <button
            type="button"
            onClick={cargarDatos}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 font-bold transition hover:bg-red-100"
          >
            <Icono nombre="actualizar" size={15} />
            Reintentar
          </button>
        </div>
      )}

      {/* INDICADORES */}
      <section>
        <div className="mb-5">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
            Resumen de actividad
          </span>

          <h3 className="mt-1 text-xl font-bold text-gray-800">
            Tus reservas
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Consulta el estado de tus experiencias turísticas.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {/* TOTAL */}
          <div className="relative overflow-hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                  Total reservas
                </p>

                <p className="mt-3 text-4xl font-bold text-emerald-950">
                  {totalReservas.toString().padStart(2, "0")}
                </p>

                <p className="mt-2 text-xs text-gray-400">
                  Todas tus experiencias
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-950 text-white">
                <Icono nombre="calendario" size={22} />
              </div>
            </div>

            <div className="absolute bottom-0 left-0 h-1 w-full bg-emerald-800" />
          </div>

          {/* CONFIRMADAS */}
          <div className="relative overflow-hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                  Confirmadas
                </p>

                <p className="mt-3 text-4xl font-bold text-emerald-700">
                  {confirmadas.toString().padStart(2, "0")}
                </p>

                <p className="mt-2 text-xs text-gray-400">
                  Reservas aprobadas
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Icono nombre="check" size={22} />
              </div>
            </div>

            <div className="absolute bottom-0 left-0 h-1 w-full bg-emerald-500" />
          </div>

          {/* PENDIENTES */}
          <div className="relative overflow-hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                  Pendientes
                </p>

                <p className="mt-3 text-4xl font-bold text-amber-600">
                  {pendientes.toString().padStart(2, "0")}
                </p>

                <p className="mt-2 text-xs text-gray-400">
                  Esperando confirmación
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Icono nombre="reloj" size={22} />
              </div>
            </div>

            <div className="absolute bottom-0 left-0 h-1 w-full bg-amber-400" />
          </div>

          {/* CANCELADAS */}
          <div className="relative overflow-hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                  Canceladas
                </p>

                <p className="mt-3 text-4xl font-bold text-red-600">
                  {canceladas.toString().padStart(2, "0")}
                </p>

                <p className="mt-2 text-xs text-gray-400">
                  Reservas canceladas
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Icono nombre="cancelar" size={22} />
              </div>
            </div>

            <div className="absolute bottom-0 left-0 h-1 w-full bg-red-400" />
          </div>
        </div>
      </section>

      {/* DISTRIBUCIÓN DE EXPERIENCIAS */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">

        <div className="rounded-[24px] border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                Tus experiencias
              </span>

              <h3 className="mt-1 text-lg font-bold text-gray-800">
                Tipos de reserva
              </h3>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCE9DF] text-emerald-800">
              <Icono nombre="maleta" size={21} />
            </div>
          </div>

          <div className="mt-7 space-y-6">

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-700">
                  Servicios turísticos
                </span>

                <span className="text-sm font-bold text-emerald-800">
                  {totalServicios}
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-emerald-700 transition-all"
                  style={{
                    width: `${
                      totalReservas
                        ? (totalServicios / totalReservas) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-700">
                  Eventos turísticos
                </span>

                <span className="text-sm font-bold text-amber-700">
                  {totalEventos}
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all"
                  style={{
                    width: `${
                      totalReservas
                        ? (totalEventos / totalReservas) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>

          <p className="mt-6 text-xs text-gray-400">
            Distribución calculada a partir de tus reservas registradas.
          </p>
        </div>

        {/* ACCESO A RESERVAS */}
        <div className="flex flex-col justify-between rounded-[24px] bg-[#F5F8F5] p-6">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-950 text-white">
              <Icono nombre="calendario" size={23} />
            </div>

            <h3 className="mt-5 text-xl font-bold text-emerald-950">
              Administra tus reservas
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              Consulta los detalles de tus servicios y eventos,
              revisa las fechas y conoce el estado de cada reserva.
            </p>
          </div>

          <button
            type="button"
            onClick={onVerReservas}
            className="mt-6 inline-flex w-full items-center justify-center gap-3 rounded-xl bg-emerald-950 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-800"
          >
            Ver todas mis reservas
            <Icono nombre="flecha" size={17} />
          </button>
        </div>
      </section>

      {/* PRÓXIMAS EXPERIENCIAS */}
      <section className="overflow-hidden rounded-[24px] border border-gray-200 bg-white shadow-sm">

        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:px-7">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
              Organiza tus viajes
            </span>

            <h3 className="mt-1 text-xl font-bold text-emerald-950">
              Próximas experiencias
            </h3>

            <p className="mt-1 text-sm text-gray-400">
              Tus próximas reservas pendientes y confirmadas.
            </p>
          </div>

          <button
            type="button"
            onClick={cargarDatos}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-emerald-900 transition hover:bg-emerald-50"
          >
            <Icono nombre="actualizar" size={16} />
            Actualizar
          </button>
        </div>

        <div className="space-y-3 p-5 sm:p-7">

          {proximasExperiencias.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-[#FAFCFA] px-5 py-12 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#DCE9DF] text-emerald-800">
                <Icono nombre="calendario" size={29} />
              </div>

              <h4 className="mt-4 font-bold text-emerald-950">
                No tienes próximas experiencias
              </h4>

              <p className="mt-2 text-sm text-gray-500">
                Cuando reserves un servicio o evento, aparecerá aquí.
              </p>

              <Link
                to="/"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-950 px-5 py-3 text-sm font-bold text-white no-underline transition hover:bg-emerald-800"
              >
                <Icono nombre="explorar" size={17} />
                Explorar experiencias
              </Link>
            </div>
          ) : (
            proximasExperiencias.map((reserva) => {
              const esEvento = reserva.tipo === "evento";

              return (
                <article
                  key={`${reserva.tipo}-${reserva.id}`}
                  className="flex flex-col gap-4 rounded-2xl border border-gray-100 p-4 transition hover:border-emerald-200 hover:bg-[#FAFCFA] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                        esEvento
                          ? "bg-amber-50 text-amber-700"
                          : "bg-[#DCE9DF] text-emerald-800"
                      }`}
                    >
                      <Icono
                        nombre={esEvento ? "evento" : "servicio"}
                        size={22}
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        {esEvento ? "Evento" : "Servicio"} #{reserva.id}
                      </p>

                      <h4 className="mt-1 break-words text-sm font-bold text-emerald-950">
                        {reserva.nombre}
                      </h4>

                      <p className="mt-1 text-xs text-gray-500">
                        {formatearFecha(reserva.fecha)}
                        {" · "}
                        {reserva.personas}{" "}
                        {reserva.personas === 1 ? "persona" : "personas"}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`w-fit shrink-0 rounded-lg border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${colorEstado(
                      reserva.estado
                    )}`}
                  >
                    {reserva.estado || "Pendiente"}
                  </span>
                </article>
              );
            })
          )}
        </div>

        <div className="border-t border-gray-100 px-5 py-4 text-center sm:px-7">
          <button
            type="button"
            onClick={onVerReservas}
            className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 transition hover:text-amber-700"
          >
            Consultar historial completo
            <Icono nombre="flecha" size={16} />
          </button>
        </div>
      </section>

      {/* ACCESOS RÁPIDOS */}
      <section>
        <div className="mb-5">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
            Tu cuenta
          </span>

          <h3 className="mt-1 text-xl font-bold text-gray-800">
            Accesos rápidos
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Continúa organizando tus experiencias.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

          {/* MIS RESERVAS */}
          <button
            type="button"
            onClick={onVerReservas}
            className="group rounded-[24px] border border-gray-200 bg-white p-6 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-md sm:p-7"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCE9DF] text-emerald-800 transition group-hover:bg-emerald-900 group-hover:text-white">
                <Icono nombre="calendario" size={27} />
              </div>

              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-50 text-gray-400 transition group-hover:bg-amber-100 group-hover:text-amber-700">
                <Icono nombre="flecha" size={18} />
              </span>
            </div>

            <h4 className="mt-5 text-lg font-bold text-gray-800">
              Mis reservas
            </h4>

            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Consulta el estado, las fechas y los detalles de tus
              reservas de servicios y eventos.
            </p>

            <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-800">
              Consultar reservas
              <Icono nombre="flecha" size={16} />
            </span>
          </button>

          {/* EXPLORAR */}
          <Link
            to="/"
            className="group rounded-[24px] border border-gray-200 bg-white p-6 text-left no-underline shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-md sm:p-7"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCE9DF] text-emerald-800 transition group-hover:bg-emerald-900 group-hover:text-white">
                <Icono nombre="explorar" size={27} />
              </div>

              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-50 text-gray-400 transition group-hover:bg-amber-100 group-hover:text-amber-700">
                <Icono nombre="flecha" size={18} />
              </span>
            </div>

            <h4 className="mt-5 text-lg font-bold text-gray-800">
              Explorar servicios
            </h4>

            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Encuentra experiencias turísticas, conoce nuevos destinos
              y descubre todo lo que Colombia tiene para ofrecer.
            </p>

            <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-800">
              Descubrir experiencias
              <Icono nombre="flecha" size={16} />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}

export default ResumenCliente;
