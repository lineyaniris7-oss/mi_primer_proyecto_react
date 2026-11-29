
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaCalendarCheck,
  FaUsers,
  FaMapLocationDot,
  FaBan,
  FaRotate,
  FaCompass,
} from "react-icons/fa6";

import { FaSearch } from "react-icons/fa";

import {
  listarReservasAPI,
  cancelarReservaAPI,
} from "../../services/reservaService";

import {
  listarReservasEventosAPI,
  cancelarReservaEventoAPI,
} from "../../services/reservaEventoService";

import { listarServiciosAPI } from "../../services/servicioService";

function MisReservas() {
  const [reservas, setReservas] = useState([]);
  const [reservasEventos, setReservasEventos] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [cancelando, setCancelando] = useState(null);
  const [filtro, setFiltro] = useState("Todas");
  const [busqueda, setBusqueda] = useState("");

  // Cargar reservas de servicios, eventos y servicios turísticos.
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

  // Cancelar una reserva según su tipo.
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

  // Obtener el nombre del servicio turístico.
  const obtenerNombreServicio = (servicioId) => {
    const servicio = servicios.find(
      (item) => item.id === servicioId
    );

    return servicio?.nombre || `Servicio #${servicioId}`;
  };

  // Formatear fecha.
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

  // Obtener el tiempo de creación de una reserva.
  const obtenerTiempoCreacion = (fecha) => {
    if (!fecha) return null;

    const tiempo = new Date(fecha).getTime();

    return Number.isNaN(tiempo) ? null : tiempo;
  };

  // Colores según el estado.
  const colorEstado = (estado) => {
    switch (estado?.toLowerCase()) {
      case "confirmada":
        return "bg-green-100 text-green-700";

      case "cancelada":
        return "bg-red-100 text-red-700";

      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  // Unificar las reservas de servicios y eventos.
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

    // Las reservas sin fecha de creación quedan al final.
    if (tiempoA === null && tiempoB === null) return 0;
    if (tiempoA === null) return 1;
    if (tiempoB === null) return -1;

    // Más recientes primero.
    return tiempoB - tiempoA;
  });

  // Aplicar filtros y búsqueda.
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

  if (cargando) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
        <p className="text-gray-500">
          Cargando tus reservas...
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Mis reservas
          </h2>

          <p className="mt-2 text-gray-500">
            Consulta tus reservas de servicios y eventos turísticos.
          </p>
        </div>

        <button
          type="button"
          onClick={cargarDatos}
          disabled={cargando}
          className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"
        >
          <FaRotate />
          Actualizar
        </button>
      </div>

      {/* Buscador */}
      <div className="relative">
        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

        <input
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por nombre, número de reserva o estado..."
          className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        />
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-2">
        {["Todas", "Servicios", "Eventos"].map((opcion) => (
          <button
            key={opcion}
            type="button"
            onClick={() => setFiltro(opcion)}
            className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
              filtro === opcion
                ? "bg-emerald-700 text-white shadow-sm"
                : "border border-gray-200 bg-white text-gray-600 hover:bg-emerald-50"
            }`}
          >
            {opcion}
          </button>
        ))}
      </div>

      {/* Mensaje de error */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Lista de reservas */}
      {reservasFiltradas.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
          <FaCalendarCheck
            size={40}
            className="mx-auto text-emerald-600"
          />

          <h3 className="mt-4 text-lg font-bold text-gray-800">
            {reservasUnificadas.length === 0
              ? "Todavía no tienes reservas"
              : "No encontramos reservas"}
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            {reservasUnificadas.length === 0
              ? "Explora nuestro sitio web y descubre las experiencias turísticas disponibles."
              : "Prueba con otro término de búsqueda o cambia el filtro seleccionado."}
          </p>

          {reservasUnificadas.length === 0 && (
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/servicios"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white no-underline transition hover:bg-emerald-800"
              >
                <FaCompass />
                Explorar servicios
              </Link>

              <Link
                to="/eventos"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-700 px-5 py-3 font-semibold text-emerald-700 no-underline transition hover:bg-emerald-50"
              >
                <FaCalendarCheck />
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
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                      Reserva #{reserva.id}
                    </p>

                    <h3 className="mt-2 text-lg font-bold text-gray-800">
                      {reserva.nombre ||
                        (esEvento
                          ? "Evento turístico"
                          : "Servicio turístico")}
                    </h3>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      esEvento
                        ? "bg-blue-100 text-blue-700"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {esEvento ? "Evento" : "Servicio"}
                  </span>
                </div>

                <div className="mt-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${colorEstado(
                      reserva.estado
                    )}`}
                  >
                    {reserva.estado}
                  </span>
                </div>

                <div className="mt-5 space-y-3 text-sm text-gray-600">
                  <p className="flex items-center gap-3">
                    <FaCalendarCheck className="text-emerald-700" />
                    {formatearFecha(reserva.fecha)}
                  </p>

                  <p className="flex items-center gap-3">
                    <FaUsers className="text-emerald-700" />
                    {reserva.personas}{" "}
                    {reserva.personas === 1
                      ? "persona"
                      : "personas"}
                  </p>

                  <p className="flex items-center gap-3">
                    <FaMapLocationDot className="text-emerald-700" />
                    {esEvento
                      ? "Evento turístico"
                      : "Servicio turístico"}
                  </p>
                </div>

                {reserva.estado?.toLowerCase() !== "cancelada" && (
                  <button
                    type="button"
                    onClick={() =>
                      cancelarReserva(reserva.tipo, reserva.id)
                    }
                    disabled={cancelando === identificador}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <FaBan />

                    {cancelando === identificador
                      ? "Cancelando..."
                      : "Cancelar reserva"}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default MisReservas;
