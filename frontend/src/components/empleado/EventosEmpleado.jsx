
import { useEffect, useState } from "react";

import {
  listarEventosAPI,
  crearEventoAPI,
} from "../../services/eventoService";

import EventoFormulario from "../admin/eventos/EventoFormulario";
import EventosTabla from "../admin/eventos/EventosTabla";

function EventosEmpleado() {
  const [eventos, setEventos] = useState([]);
  const [modalAbierto, setModalAbierto] = useState(false);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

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

  // CREAR EVENTO
  const guardarEvento = async (datos) => {
    try {
      setGuardando(true);
      setError("");
      setMensaje("");

      await crearEventoAPI(datos);

      await cargarEventos();

      setModalAbierto(false);
      setMensaje("Evento creado y publicado correctamente.");
    } catch (error) {
      setError(error.message);
    } finally {
      setGuardando(false);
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
            Consulta y registra eventos turísticos de Colombia.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError("");
            setMensaje("");
            setModalAbierto(true);
          }}
          className="rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800"
        >
          + Crear evento
        </button>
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

      {/* TABLA SIN ACCIONES DE ADMINISTRADOR */}
      <EventosTabla
        eventos={eventos}
        cargando={cargando}
      />

      {/* FORMULARIO */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl">
            <EventoFormulario
              key="nuevo-evento"
              evento={null}
              onGuardar={guardarEvento}
              onCerrar={() => {
                setModalAbierto(false);
                setError("");
              }}
              guardando={guardando}
              error={error}
            />
          </div>
        </div>
      )}
    </section>
  );
}

export default EventosEmpleado;
