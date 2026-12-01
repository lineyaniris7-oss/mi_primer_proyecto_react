
import { useEffect, useState } from "react";

import {
  listarReservasAPI,
  actualizarReservaAPI,
  cancelarReservaAPI,
} from "../../services/reservaService";

import {
  listarReservasEventosAPI,
  actualizarReservaEventoAPI,
  cancelarReservaEventoAPI,
} from "../../services/reservaEventoService";

import { obtenerMisPermisosAPI } from "../../services/authService";

import ReservasTabla from "../admin/reservas/ReservasTabla";
import ReservaFormulario from "../admin/reservas/ReservaFormulario";

function Icono({ nombre, size = 22, className = "" }) {
  const iconos = {
    calendario: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
        <path d="M8 14h.01M12 14h.01M16 14h.01" />
      </>
    ),
    buscar: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    actualizar: (
      <>
        <path d="M20 7v5h-5" />
        <path d="M4 17v-5h5" />
        <path d="M5.6 9a7 7 0 0 1 11.9-2L20 12" />
        <path d="M4 12l2.5 5a7 7 0 0 0 11.9-2" />
      </>
    ),
    reserva: (
      <>
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M8 2v4M16 2v4M3 9h18" />
        <path d="m9 15 2 2 4-4" />
      </>
    ),
    servicio: (
      <>
        <path d="M3 21h18M5 21V7l7-4 7 4v14" />
        <path d="M9 21v-5h6v5M9 10h.01M15 10h.01" />
      </>
    ),
    evento: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
        <path d="M12 13v4M10 15h4" />
      </>
    ),
    personas: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    check: (
      <>
        <path d="m5 12 4 4L19 6" />
      </>
    ),
    error: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v4M12 16h.01" />
      </>
    ),
    flecha: (
      <>
        <path d="M5 12h14M12 5l7 7-7 7" />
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

function ReservasEmpleado() {
  const [reservas, setReservas] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [cargandoPermisos, setCargandoPermisos] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [avisoPermiso, setAvisoPermiso] = useState("");
  const [reservaEditando, setReservaEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [permisos, setPermisos] = useState([]);

  // Consultar permisos efectivos
  const cargarPermisos = async () => {
    try {
      const datos = await obtenerMisPermisosAPI();
      setPermisos(Array.isArray(datos) ? datos : []);
      setError("");
    } catch (error) {
      setPermisos([]);
      setError(error.message);
    } finally {
      setCargandoPermisos(false);
    }
  };

  useEffect(() => {
    cargarPermisos();

    const intervalo = setInterval(() => {
      cargarPermisos();
    }, 10000);

    return () => clearInterval(intervalo);
  }, []);

  // Comprobar permisos efectivos
  const tienePermiso = (modulo, accion) => {
    return permisos.some(
      (permiso) =>
        permiso.modulo === modulo &&
        permiso.accion === accion &&
        permiso.permitido === true
    );
  };

  const puedeLeerServicios = tienePermiso("reservas", "leer");
  const puedeActualizarServicios = tienePermiso("reservas", "actualizar");
  const puedeCancelarServicios = tienePermiso("reservas", "cancelar");

  const puedeLeerEventos = tienePermiso("reservas_eventos", "leer");
  const puedeActualizarEventos = tienePermiso("reservas_eventos", "actualizar");
  const puedeCancelarEventos = tienePermiso("reservas_eventos", "cancelar");

  const puedeLeerAlguna =
    puedeLeerServicios || puedeLeerEventos;

  // Cargar únicamente los tipos de reservas autorizados
  const cargarReservas = async () => {
    if (cargandoPermisos) return;

    if (!puedeLeerAlguna) {
      setReservas([]);
      setCargando(false);
      return;
    }

    try {
      setCargando(true);
      setError("");

      const solicitudes = await Promise.allSettled([
        puedeLeerServicios
          ? listarReservasAPI()
          : Promise.resolve([]),

        puedeLeerEventos
          ? listarReservasEventosAPI()
          : Promise.resolve([]),
      ]);

      const errores = solicitudes
        .filter((resultado) => resultado.status === "rejected")
        .map((resultado) => resultado.reason?.message);

      const reservasServicios =
        solicitudes[0].status === "fulfilled"
          ? solicitudes[0].value
          : [];

      const reservasEventos =
        solicitudes[1].status === "fulfilled"
          ? solicitudes[1].value
          : [];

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

      if (errores.length > 0) {
        setError(errores.join(" "));
      }
    } catch (error) {
      setError(error.message);
      setReservas([]);
    } finally {
      setCargando(false);
    }
  };

  // Recargar cuando cambien los permisos de lectura
  useEffect(() => {
    if (!cargandoPermisos) {
      cargarReservas();
    }
  }, [
    cargandoPermisos,
    puedeLeerServicios,
    puedeLeerEventos,
  ]);

  // Cerrar formulario si se pierde el permiso de lectura o actualización
  useEffect(() => {
    if (!reservaEditando) return;

    const puedeActualizar = reservaEditando.tipo === "evento"
      ? puedeLeerEventos && puedeActualizarEventos
      : puedeLeerServicios && puedeActualizarServicios;

    if (!puedeActualizar) {
      setReservaEditando(null);
      setAvisoPermiso("No tienes permiso para hacer esto.");
    }
  }, [
    permisos,
    reservaEditando,
    puedeLeerServicios,
    puedeActualizarServicios,
    puedeLeerEventos,
    puedeActualizarEventos,
  ]);

  // Buscar reservas por cualquier dato
  const reservasFiltradas = reservas.filter((reserva) => {
    const termino = busqueda.trim().toLocaleLowerCase("es");

    if (!termino) return true;

    const textoReserva = Object.entries(reserva)
      .filter(([campo, valor]) => (
        valor !== null &&
        valor !== undefined &&
        typeof valor !== "object" &&
        !["imagenes", "imagen"].includes(campo)
      ))
      .map(([campo, valor]) => `${campo} ${valor}`)
      .join(" ")
      .toLocaleLowerCase("es");

    return textoReserva.includes(termino);
  });

  // Abrir edición
  const abrirEdicion = (reserva) => {
    const autorizado = reserva.tipo === "evento"
      ? puedeLeerEventos && puedeActualizarEventos
      : puedeLeerServicios && puedeActualizarServicios;

    if (!autorizado) {
      setAvisoPermiso("No tienes permiso para hacer esto.");
      return;
    }

    setAvisoPermiso("");
    setReservaEditando({ ...reserva });
    setMensaje("");
    setError("");
  };

  // Cambiar campos
  const cambiarCampo = (campo, valor) => {
    setReservaEditando((actual) => {
      if (!actual) return actual;

      return {
        ...actual,
        [campo]: valor,
      };
    });
  };

  // Guardar cambios
  const guardarCambios = async (event) => {
    event.preventDefault();

    if (!reservaEditando) return;

    const autorizado = reservaEditando.tipo === "evento"
      ? puedeLeerEventos && puedeActualizarEventos
      : puedeLeerServicios && puedeActualizarServicios;

    if (!autorizado) {
      setReservaEditando(null);
      setAvisoPermiso("No tienes permiso para hacer esto.");
      return;
    }

    try {
      setGuardando(true);
      setError("");
      setMensaje("");
      setAvisoPermiso("");

      const esEvento = reservaEditando.tipo === "evento";

      if (esEvento) {
        await actualizarReservaEventoAPI(reservaEditando.id, {
          personas: Number(reservaEditando.personas),
          estado: reservaEditando.estado,
        });
      } else {
        await actualizarReservaAPI(reservaEditando.id, {
          fecha_reserva: reservaEditando.fecha_reserva,
          personas: Number(reservaEditando.personas),
          estado: reservaEditando.estado,
        });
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

  // Cancelar reserva
  const cancelar = async (reserva) => {
    const autorizado = reserva.tipo === "evento"
      ? puedeLeerEventos && puedeCancelarEventos
      : puedeLeerServicios && puedeCancelarServicios;

    if (!autorizado) {
      setAvisoPermiso("No tienes permiso para hacer esto.");
      return;
    }

    const confirmar = window.confirm(
      "¿Estás segura de que deseas cancelar esta reserva?"
    );

    if (!confirmar) return;

    try {
      setError("");
      setMensaje("");
      setAvisoPermiso("");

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

  const totalServicios = reservas.filter(
    (reserva) => reserva.tipo === "servicio"
  ).length;

  const totalEventos = reservas.filter(
    (reserva) => reserva.tipo === "evento"
  ).length;

  if (cargandoPermisos) {
    return (
      <section className="flex flex-col items-center justify-center gap-3 py-16">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-700" />
        <p className="text-sm font-medium text-emerald-900">
          Consultando permisos...
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-7 pb-8">
      {/* PORTADA */}
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 p-7 text-white shadow-lg sm:p-9">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-24 h-52 w-52 rounded-full bg-amber-400/10 blur-2xl" />

        <div className="relative z-10 flex flex-col justify-between gap-7 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-200">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
              Gestión operativa
            </span>

            <h2 className="mt-5 text-3xl font-extrabold leading-tight sm:text-4xl">
              Gestión de reservas
              <span className="block text-amber-300">
                organiza cada experiencia.
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-emerald-50 sm:text-base">
              Consulta y administra las reservas de servicios y eventos.
              Mantén organizada la experiencia de los viajeros en Azyra.
            </p>

            <button
              type="button"
              onClick={cargarReservas}
              disabled={cargando || !puedeLeerAlguna}
              title={!puedeLeerAlguna ? "No tienes permiso para hacer esto." : ""}
              className="mt-6 inline-flex items-center gap-3 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-950 shadow-sm transition hover:-translate-y-0.5 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Icono nombre="actualizar" size={18} />
              {cargando ? "Actualizando..." : "Actualizar reservas"}
            </button>
          </div>

          <div className="relative hidden h-36 w-36 shrink-0 items-center justify-center rounded-[32px] border border-amber-200/20 bg-white/10 text-amber-300 shadow-inner sm:flex">
            <Icono nombre="reserva" size={76} />
            <div className="absolute -bottom-3 -right-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400 text-emerald-950 shadow-lg">
              <Icono nombre="check" size={25} />
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5 text-xs text-emerald-100">
          <span className="font-semibold tracking-wide">
            AZYRA COLOMBIA
          </span>
          <span>Organiza. Gestiona. Conecta.</span>
        </div>
      </div>

      {/* AVISO DE PERMISOS */}
      {!puedeLeerAlguna && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <Icono nombre="error" size={21} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">
              No tienes permiso para hacer esto.
            </p>
            <p className="mt-1 text-sm">
              No tienes autorización para consultar reservas de servicios ni de eventos.
            </p>
          </div>
        </div>
      )}

      {avisoPermiso && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
          <Icono nombre="error" size={21} className="mt-0.5 shrink-0" />
          <p className="text-sm font-semibold">{avisoPermiso}</p>
        </div>
      )}

      {/* INDICADORES */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[22px] border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total de reservas</p>
              <p className="mt-2 text-3xl font-extrabold text-gray-800">
                {reservas.length}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCE9DF] text-emerald-800">
              <Icono nombre="reserva" size={23} />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-400">
            Reservas registradas en la plataforma
          </p>
        </div>

        <div className="rounded-[22px] border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Reservas de servicios</p>
              <p className="mt-2 text-3xl font-extrabold text-gray-800">
                {totalServicios}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <Icono nombre="servicio" size={23} />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-400">
            Experiencias y servicios turísticos
          </p>
        </div>

        <div className="rounded-[22px] border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Reservas de eventos</p>
              <p className="mt-2 text-3xl font-extrabold text-gray-800">
                {totalEventos}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
              <Icono nombre="evento" size={23} />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-400">
            Eventos y actividades programadas
          </p>
        </div>
      </div>

      {/* PANEL PRINCIPAL */}
      <div className="rounded-[24px] border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.15em] text-emerald-700">
              Panel operativo
            </span>

            <h3 className="mt-1 text-xl font-bold text-gray-800">
              Listado de reservas
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Busca, consulta y gestiona las reservas registradas.
            </p>
          </div>

          <div className="rounded-xl bg-[#F8FAF8] px-4 py-2.5 text-sm text-gray-600">
            Mostrando{" "}
            <span className="font-bold text-emerald-800">
              {reservasFiltradas.length}
            </span>{" "}
            de{" "}
            <span className="font-bold text-gray-800">
              {reservas.length}
            </span>{" "}
            reservas
          </div>
        </div>

        {/* BUSCADOR */}
        <div className="mt-6">
          <label
            htmlFor="buscar-reservas"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Buscar reservas
          </label>

          <div className="relative">
            <Icono
              nombre="buscar"
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              id="buscar-reservas"
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Nombre, correo, servicio, evento, estado, fecha..."
              className="w-full rounded-xl border border-gray-200 bg-[#FAFCFA] py-3 pl-12 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </div>
        </div>

        {/* MENSAJES */}
        {error && (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
            <Icono nombre="error" size={21} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">
                No fue posible completar la operación
              </p>
              <p className="mt-1 text-sm">{error}</p>
            </div>
          </div>
        )}

        {mensaje && (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-green-800">
            <Icono nombre="check" size={21} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Operación completada</p>
              <p className="mt-1 text-sm">{mensaje}</p>
            </div>
          </div>
        )}

        {/* TABLA */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-gray-100">
          <ReservasTabla
            reservas={reservasFiltradas}
            cargando={cargando}
            onEditar={abrirEdicion}
            onCancelar={cancelar}
            puedeEditarServicio={puedeLeerServicios && puedeActualizarServicios}
            puedeCancelarServicio={puedeLeerServicios && puedeCancelarServicios}
            puedeEditarEvento={puedeLeerEventos && puedeActualizarEventos}
            puedeCancelarEvento={puedeLeerEventos && puedeCancelarEventos}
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

export default ReservasEmpleado;
