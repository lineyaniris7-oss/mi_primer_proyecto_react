
import { useEffect, useState } from "react";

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

  // FILTRAR EVENTOS POR NOMBRE
  const eventosFiltrados = eventos.filter((evento) =>
    evento.nombre
      ?.toLowerCase()
      .includes(busqueda.trim().toLowerCase())
  );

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

  return (
    <section>
      {/* ENCABEZADO */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Eventos turísticos
          </h2>

          <p className="mt-1 text-gray-500">
            Administra los eventos turísticos de Colombia.
          </p>
        </div>

        <button
          type="button"
          onClick={() => abrirFormulario()}
          className="rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800"
        >
          + Crear evento
        </button>
      </div>

      {/* BUSCADOR */}
      <div className="mb-6">
        <label
          htmlFor="buscar-evento"
          className="mb-2 block text-sm font-semibold text-gray-700"
        >
          Buscar evento
        </label>

        <input
          id="buscar-evento"
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Escribe el nombre del evento..."
          className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
        />
      </div>

      {/* MENSAJES */}
      {mensaje && (
        <div className="mb-4 rounded-lg bg-green-100 p-3 text-green-800">
          {mensaje}
        </div>
      )}

      {error && !modalAbierto && (
        <div className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
          {error}
        </div>
      )}

      {/* TABLA */}
      {!cargando && eventosFiltrados.length === 0 ? (
        <div className="rounded-xl bg-white p-8 text-center shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700">
            {busqueda.trim()
              ? "No se encontraron eventos con ese nombre."
              : "No hay eventos registrados."}
          </h3>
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

      {/* FORMULARIO */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl">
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
