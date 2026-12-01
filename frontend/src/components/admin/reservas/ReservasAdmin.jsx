
import { useEffect, useState } from "react";

import {
  listarReservasAPI,
  actualizarReservaAPI,
  cancelarReservaAPI,
} from "../../../services/reservaService";

import {
  listarReservasEventosAPI,
  actualizarReservaEventoAPI,
  cancelarReservaEventoAPI,
} from "../../../services/reservaEventoService";

import ReservasTabla from "./ReservasTabla";
import ReservaFormulario from "./ReservaFormulario";

function ReservasAdmin() {
  const [reservas, setReservas] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [reservaEditando, setReservaEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);

  // Cargar reservas de servicios y eventos
  const cargarReservas = async () => {
    try {
      setCargando(true);
      setError("");

      const [reservasServicios, reservasEventos] =
        await Promise.all([
          listarReservasAPI(),
          listarReservasEventosAPI(),
        ]);

      const servicios = reservasServicios.map((reserva) => ({
        ...reserva,
        tipo: "servicio",
      }));

      const eventos = reservasEventos.map((reserva) => ({
        ...reserva,
        tipo: "evento",
      }));

      const todasLasReservas = [
        ...servicios,
        ...eventos,
      ].sort((a, b) => b.id - a.id);

      setReservas(todasLasReservas);
    } catch (error) {
      setError(error.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarReservas();
  }, []);

  // Buscar libremente en los datos de cada reserva
  const reservasFiltradas = reservas.filter((reserva) => {
    const termino = busqueda.trim().toLocaleLowerCase("es");

    if (!termino) return true;

    const textoReserva = Object.entries(reserva)
      .filter(([campo, valor]) => {
        return (
          valor !== null &&
          valor !== undefined &&
          typeof valor !== "object" &&
          !["imagenes", "imagen"].includes(campo)
        );
      })
      .map(([campo, valor]) => `${campo} ${valor}`)
      .join(" ")
      .toLocaleLowerCase("es");

    return textoReserva.includes(termino);
  });

  // Abrir formulario de edición
  const abrirEdicion = (reserva) => {
    setReservaEditando({
      ...reserva,
    });

    setMensaje("");
    setError("");
  };

  // Actualizar campos del formulario
  const cambiarCampo = (campo, valor) => {
    setReservaEditando((actual) => ({
      ...actual,
      [campo]: valor,
    }));
  };

  // Guardar cambios según el tipo de reserva
  const guardarCambios = async (event) => {
    event.preventDefault();

    if (!reservaEditando) return;

    try {
      setGuardando(true);
      setError("");
      setMensaje("");

      const esEvento = reservaEditando.tipo === "evento";

      if (esEvento) {
        const datos = {
          personas: Number(reservaEditando.personas),
          estado: reservaEditando.estado,
        };

        await actualizarReservaEventoAPI(
          reservaEditando.id,
          datos
        );
      } else {
        const datos = {
          fecha_reserva: reservaEditando.fecha_reserva,
          personas: Number(reservaEditando.personas),
          estado: reservaEditando.estado,
        };

        await actualizarReservaAPI(
          reservaEditando.id,
          datos
        );
      }

      setReservaEditando(null);
      setMensaje("Reserva actualizada correctamente.");

      await cargarReservas();
    } catch (error) {
      setError(error.message);
    } finally {
      setGuardando(false);
    }
  };

  // Cancelar reserva según su tipo
  const cancelar = async (reserva) => {
    const confirmar = window.confirm(
      "¿Estás segura de que deseas cancelar esta reserva?"
    );

    if (!confirmar) return;

    try {
      setError("");
      setMensaje("");

      if (reserva.tipo === "evento") {
        await cancelarReservaEventoAPI(reserva.id);
      } else {
        await cancelarReservaAPI(reserva.id);
      }

      setMensaje("Reserva cancelada correctamente.");

      await cargarReservas();
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <section className="space-y-6">

      {/* ENCABEZADO */}
      <div className="relative overflow-hidden rounded-3xl bg-emerald-950 p-6 text-white shadow-lg sm:p-8">
        <div className="absolute -right-10 -top-12 h-44 w-44 rounded-full border-[22px] border-amber-400/10" />
        <div className="absolute -bottom-16 right-32 h-36 w-36 rounded-full bg-emerald-800/40" />

        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="mb-3 inline-block rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
              Administración
            </span>

            <h2 className="text-2xl font-bold sm:text-3xl">
              Gestión de reservas
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-emerald-100">
              Consulta y administra las reservas de servicios y eventos.
            </p>

            <div className="mt-4 h-1 w-16 rounded-full bg-amber-400" />
          </div>

          <button
            type="button"
            onClick={cargarReservas}
            disabled={cargando}
            className="shrink-0 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-emerald-950 shadow-sm transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cargando ? "Actualizando..." : "↻ Actualizar lista"}
          </button>
        </div>
      </div>

      {/* CONTENIDO */}
      <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">

        {/* MENSAJES */}
        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {mensaje && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-[#DCE9DF] p-3 text-sm font-medium text-emerald-900">
            {mensaje}
          </div>
        )}

        {/* BUSCADOR */}
        <div className="mb-5">
          <label
            htmlFor="buscar-reserva"
            className="mb-2 block text-sm font-semibold text-emerald-950"
          >
            Buscar reservas
          </label>

          <input
            id="buscar-reserva"
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Busca por nombre, correo, servicio, evento, estado, fecha..."
            className="w-full rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm text-emerald-950 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#DCE9DF] px-4 py-3">
            <span className="text-xs font-medium text-emerald-900">
              Reservas encontradas
            </span>

            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-950">
              {reservasFiltradas.length} de {reservas.length}
            </span>
          </div>
        </div>

        {/* TABLA */}
        <div className="overflow-hidden rounded-2xl border border-emerald-100">
          <ReservasTabla
            reservas={reservasFiltradas}
            cargando={cargando}
            onEditar={abrirEdicion}
            onCancelar={cancelar}

            // El administrador tiene acceso completo.
            puedeEditarServicio={true}
            puedeCancelarServicio={true}
            puedeEditarEvento={true}
            puedeCancelarEvento={true}
          />
        </div>
      </div>

      {/* FORMULARIO DE EDICIÓN */}
      {reservaEditando && (
        <ReservaFormulario
          reserva={reservaEditando}
          onGuardar={guardarCambios}
          onCerrar={() => setReservaEditando(null)}
          onChange={cambiarCampo}
          guardando={guardando}
        />
      )}
    </section>
  );
}

export default ReservasAdmin;
