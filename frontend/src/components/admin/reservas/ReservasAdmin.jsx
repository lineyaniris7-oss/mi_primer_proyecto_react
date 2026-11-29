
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Gestión de reservas
          </h2>

          <p className="mt-1 text-gray-500">
            Consulta y administra las reservas de servicios y eventos.
          </p>
        </div>

        <button
          onClick={cargarReservas}
          disabled={cargando}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          {cargando ? "Actualizando..." : "Actualizar lista"}
        </button>
      </div>

      {error && (
        <p className="rounded-lg bg-red-100 p-3 text-red-700">
          {error}
        </p>
      )}

      {mensaje && (
        <p className="rounded-lg bg-green-100 p-3 text-green-700">
          {mensaje}
        </p>
      )}

      {/* Buscador de reservas */}
      <div className="relative">
        <input
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Busca por nombre, correo, servicio, evento, estado, fecha..."
          className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-700 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
        />

        <p className="mt-2 text-sm text-gray-500">
          Mostrando {reservasFiltradas.length} de {reservas.length} reservas.
        </p>
      </div>

      <ReservasTabla
        reservas={reservasFiltradas}
        cargando={cargando}
        onEditar={abrirEdicion}
        onCancelar={cancelar}
      />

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
