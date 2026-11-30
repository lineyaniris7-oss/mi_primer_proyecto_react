
import { useEffect, useMemo, useState } from "react";

import { obtenerSesion } from "../../../services/authService";

import {
  listarEventosAPI,
  crearEventoAPI,
  actualizarEventoAPI,
  desactivarEventoAPI,
} from "../../../services/eventoService";

import EventoFormulario from "./EventoFormulario";
import EventosTabla from "./EventosTabla";

function EventosAdmin() {
  const [eventos, setEventos] = useState([]);
  const [eventoEditando, setEventoEditando] = useState(null);

  const [busqueda, setBusqueda] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const sesion = obtenerSesion();
  const esAdministrador =
    sesion?.usuario?.rol === "Administrador";

  // CARGAR EVENTOS
  const cargarEventos = async () => {
    try {
      setCargando(true);
      setError("");

      const datos = await listarEventosAPI();
      setEventos(datos);
    } catch (error) {
      setError(error.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarEventos();
  }, []);

  // FILTRAR EVENTOS
  const eventosFiltrados = useMemo(() => {
    return eventos.filter((evento) =>
      evento.nombre
        ?.toLowerCase()
        .includes(busqueda.trim().toLowerCase())
    );
  }, [eventos, busqueda]);

  // ABRIR FORMULARIO
  const abrirFormulario = (evento = null) => {
    setError("");
    setMensaje("");
    setEventoEditando(evento);
    setModalAbierto(true);
  };

  // CERRAR FORMULARIO
  const cerrarFormulario = () => {
    setModalAbierto(false);
    setEventoEditando(null);
    setError("");
  };

  // CREAR O ACTUALIZAR EVENTO
  const guardarEvento = async (datos) => {
    setError("");
    setMensaje("");

    try {
      setGuardando(true);

      if (eventoEditando) {
        if (!esAdministrador) return;

        await actualizarEventoAPI(eventoEditando.id, datos);
      } else {
        await crearEventoAPI(datos);
      }

      await cargarEventos();
      cerrarFormulario();

      setMensaje(
        eventoEditando
          ? "Evento actualizado correctamente."
          : "Evento creado y publicado correctamente."
      );
    } catch (error) {
      setError(error.message);
    } finally {
      setGuardando(false);
    }
  };

  // DESACTIVAR EVENTO: SOLO ADMINISTRADOR
  const desactivarEvento = async (id) => {
    if (!esAdministrador) return;

    const confirmar = window.confirm(
      "¿Estás segura de que deseas desactivar este evento?"
    );

    if (!confirmar) return;

    setError("");
    setMensaje("");

    try {
      await desactivarEventoAPI(id);
      await cargarEventos();

      setMensaje("Evento desactivado correctamente.");
    } catch (error) {
      setError(error.message);
    }
  };

  // RESUMEN
  const totalEventos = eventos.length;

  const eventosActivos = eventos.filter(
    (evento) => evento.activo !== false
  ).length;

  const eventosInactivos = totalEventos - eventosActivos;

  return (
    <section className="space-y-6">

      {/* ENCABEZADO */}
      <div className="relative overflow-hidden rounded-3xl bg-emerald-950 p-6 text-white shadow-lg sm:p-8">
        <div className="absolute -right-10 -top-12 h-44 w-44 rounded-full border-[22px] border-amber-400/10" />
        <div className="absolute -bottom-16 right-32 h-36 w-36 rounded-full bg-emerald-800/40" />

        <div className="relative z-10">
          <span className="mb-3 inline-block rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
            Administración
          </span>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">
                Eventos turísticos
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-relaxed text-emerald-100">
                Gestiona las experiencias y actividades turísticas de Colombia.
              </p>

              <div className="mt-4 h-1 w-16 rounded-full bg-amber-400" />
            </div>

            <button
              type="button"
              onClick={() => abrirFormulario()}
              className="shrink-0 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-emerald-950 shadow-sm transition hover:bg-amber-300"
            >
              + Crear evento
            </button>
          </div>
        </div>
      </div>

      {/* RESUMEN */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-gray-500">
              Total de eventos
            </p>

            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCE9DF] text-lg text-emerald-900">
              ✦
            </span>
          </div>

          <p className="mt-3 text-3xl font-bold text-emerald-950">
            {cargando ? "—" : totalEventos}
          </p>

          <div className="mt-3 h-1 w-full rounded-full bg-[#DCE9DF]" />
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-gray-500">
              Eventos activos
            </p>

            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-lg text-emerald-800">
              ✓
            </span>
          </div>

          <p className="mt-3 text-3xl font-bold text-emerald-700">
            {cargando ? "—" : eventosActivos}
          </p>

          <div className="mt-3 h-1 w-full rounded-full bg-emerald-100" />
        </div>

        <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-gray-500">
              Eventos inactivos
            </p>

            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-lg text-amber-800">
              ◷
            </span>
          </div>

          <p className="mt-3 text-3xl font-bold text-amber-600">
            {cargando ? "—" : eventosInactivos}
          </p>

          <div className="mt-3 h-1 w-full rounded-full bg-amber-100" />
        </div>
      </div>

      {/* CONTENIDO */}
      <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">

        {/* MENSAJES */}
        {mensaje && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-[#DCE9DF] p-3 text-sm font-medium text-emerald-900">
            {mensaje}
          </div>
        )}

        {error && !modalAbierto && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {/* BUSCADOR */}
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between gap-3">
            <label
              htmlFor="buscar-evento"
              className="text-sm font-semibold text-emerald-950"
            >
              Buscar eventos
            </label>

            <span className="text-xs text-gray-400">
              {eventosFiltrados.length} resultados
            </span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="buscar-evento"
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre del evento..."
              className="w-full rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm text-emerald-950 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />

            <button
              type="button"
              onClick={cargarEventos}
              disabled={cargando}
              className="shrink-0 rounded-xl border border-emerald-700 px-5 py-3 text-sm font-bold text-emerald-800 transition hover:bg-[#DCE9DF] disabled:opacity-50"
            >
              ↻ Actualizar
            </button>
          </div>
        </div>

        {/* ENCABEZADO DE TABLA */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 pb-4">
          <div>
            <h3 className="font-bold text-emerald-950">
              Listado de eventos
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Consulta y administra los eventos registrados.
            </p>
          </div>

          <span className="rounded-full bg-[#DCE9DF] px-3 py-1 text-xs font-bold text-emerald-950">
            {eventosFiltrados.length} eventos
          </span>
        </div>

        {/* TABLA */}
        {!cargando && eventosFiltrados.length === 0 ? (
          <div className="rounded-2xl border border-emerald-100 bg-[#DCE9DF]/40 p-8 text-center">
            <span className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#DCE9DF] text-2xl text-emerald-900">
              ✦
            </span>

            <h3 className="font-bold text-emerald-950">
              {busqueda.trim()
                ? "No se encontraron eventos."
                : "No hay eventos registrados."}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {busqueda.trim()
                ? "Intenta modificar el nombre que estás buscando."
                : "Cuando se creen eventos, aparecerán en este espacio."}
            </p>
          </div>
        ) : (
          <EventosTabla
            eventos={eventosFiltrados}
            cargando={cargando}
            onEditar={esAdministrador ? abrirFormulario : null}
            onDesactivar={
              esAdministrador ? desactivarEvento : null
            }
          />
        )}
      </div>

      {/* FORMULARIO MODAL */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-3 backdrop-blur-sm sm:p-5">
          <div className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-3xl shadow-2xl">
            <EventoFormulario
              key={eventoEditando?.id ?? "nuevo"}
              evento={eventoEditando}
              onGuardar={guardarEvento}
              onCerrar={cerrarFormulario}
              guardando={guardando}
              error={error}
            />
          </div>
        </div>
      )}
    </section>
  );
}

export default EventosAdmin;
