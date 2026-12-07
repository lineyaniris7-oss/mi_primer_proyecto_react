
import { useCallback, useEffect, useState } from "react";

import {
  FaMapLocationDot,
  FaCalendarDays,
  FaCalendarCheck,
  FaEnvelope,
  FaUsers,
  FaClock,
  FaCircleCheck,
  FaHourglassHalf,
  FaBan,
  FaArrowRight,
  FaRotate,
  FaClipboardList,
  FaCompass,
} from "react-icons/fa6";

import { obtenerDashboardEmpleadoAPI } from "../../services/dashboardEmpleadoService";


const FORMATO_FECHA = (fecha) => {
  if (!fecha) return "Fecha no disponible";

  const partes = String(fecha).split("-");

  if (partes.length === 3) {
    const fechaLocal = new Date(
      Number(partes[0]),
      Number(partes[1]) - 1,
      Number(partes[2])
    );

    return fechaLocal.toLocaleDateString("es-CO", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  const fechaConvertida = new Date(fecha);

  if (Number.isNaN(fechaConvertida.getTime())) {
    return "Fecha no disponible";
  }

  return fechaConvertida.toLocaleDateString("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};


const FORMATO_MONEDA = (valor) => {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(Number(valor) || 0);
};


const TarjetaEstadistica = ({
  titulo,
  valor,
  descripcion,
  icono: Icono,
  color,
  onClick,
}) => {
  const contenido = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500">{titulo}</p>

          <p className="mt-3 text-3xl font-extrabold tracking-tight text-emerald-950">
            {valor ?? 0}
          </p>
        </div>

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${color}`}
        >
          <Icono size={21} />
        </div>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-gray-500">
        {descripcion}
      </p>

      {onClick && (
        <div className="mt-4 flex items-center gap-2 text-xs font-bold text-emerald-800">
          Ir al módulo
          <FaArrowRight size={10} />
        </div>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="w-full rounded-2xl border border-emerald-100 bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md"
      >
        {contenido}
      </button>
    );
  }

  return (
    <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
      {contenido}
    </div>
  );
};


const EstadoReserva = ({ estado }) => {
  const estados = {
    pendiente: {
      texto: "Pendiente",
      clase: "bg-amber-50 text-amber-800",
      icono: FaHourglassHalf,
    },
    confirmada: {
      texto: "Confirmada",
      clase: "bg-emerald-50 text-emerald-800",
      icono: FaCircleCheck,
    },
    cancelada: {
      texto: "Cancelada",
      clase: "bg-red-50 text-red-700",
      icono: FaBan,
    },
  };

  const configuracion = estados[String(estado || "").toLowerCase()] || {
    texto: estado || "Sin estado",
    clase: "bg-gray-100 text-gray-700",
    icono: FaClipboardList,
  };

  const Icono = configuracion.icono;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${configuracion.clase}`}
    >
      <Icono size={10} />
      {configuracion.texto}
    </span>
  );
};


const PanelVacio = ({ mensaje }) => (
  <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-7 text-center">
    <p className="text-sm text-gray-500">{mensaje}</p>
  </div>
);


function ResumenEmpleado({ onCambiarSeccion }) {
  const [dashboard, setDashboard] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargarDashboard = useCallback(async () => {
    try {
      setError("");
      setCargando(true);

      const datos = await obtenerDashboardEmpleadoAPI();

      setDashboard(datos);
    } catch (err) {
      setError(
        err.message || "Ocurrió un error al cargar el dashboard."
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDashboard();
  }, [cargarDashboard]);

  if (cargando && !dashboard) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center gap-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-800" />

        <p className="text-sm font-medium text-gray-500">
          Cargando información de tu espacio de trabajo...
        </p>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <FaClipboardList size={23} />
        </div>

        <h3 className="mt-4 text-lg font-bold text-emerald-950">
          No pudimos cargar tu dashboard
        </h3>

        <p className="mx-auto mt-2 max-w-lg text-sm text-gray-500">
          {error}
        </p>

        <button
          type="button"
          onClick={cargarDashboard}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
        >
          <FaRotate size={13} />
          Intentar nuevamente
        </button>
      </div>
    );
  }

  const permisos = dashboard?.permisos || {};
  const servicios = dashboard?.servicios;
  const eventos = dashboard?.eventos;
  const reservasServicios = dashboard?.reservas_servicios;
  const reservasEventos = dashboard?.reservas_eventos;
  const mensajes = dashboard?.mensajes;

  const nombre = [
    dashboard?.empleado?.nombre,
    dashboard?.empleado?.apellido,
  ]
    .filter(Boolean)
    .join(" ");

  const reservasProximas = [
    ...(reservasServicios?.proximas || []).map((reserva) => ({
      ...reserva,
      tipo: "Servicio",
      nombre: reserva.servicio,
      seccion: "Reservas",
    })),
    ...(reservasEventos?.proximas || []).map((reserva) => ({
      ...reserva,
      tipo: "Evento",
      nombre: reserva.evento,
      seccion: "Reservas",
    })),
  ]
    .sort((a, b) => {
      return String(a.fecha || "").localeCompare(String(b.fecha || ""));
    })
    .slice(0, 5);

  const accesos = [
    {
      nombre: "Servicios",
      descripcion: "Consulta los servicios turísticos.",
      icono: FaMapLocationDot,
      permitido: permisos.servicios_leer,
      seccion: "Servicios",
    },
    {
      nombre: "Eventos",
      descripcion: "Consulta y registra eventos turísticos.",
      icono: FaCalendarDays,
      permitido: permisos.eventos_leer,
      seccion: "Eventos",
    },
    {
      nombre: "Reservas",
      descripcion: "Consulta y gestiona las reservas.",
      icono: FaCalendarCheck,
      permitido:
        permisos.reservas_leer || permisos.reservas_eventos_leer,
      seccion: "Reservas",
    },
    {
      nombre: "Mensajes",
      descripcion: "Responde las inquietudes de los visitantes.",
      icono: FaEnvelope,
      permitido: permisos.mensajes_responder,
      seccion: "Mensajes",
    },
  ];

  return (
    <div className="space-y-8">
      {/* BIENVENIDA */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">
            Panel de empleado
          </span>

          <h2 className="mt-4 text-2xl font-bold tracking-tight text-emerald-950 sm:text-3xl">
            ¡Bienvenido{nombre ? `, ${nombre}` : ""}!
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-500">
            Este es el resumen de tu actividad en Azyra. Aquí puedes
            consultar la información de los módulos que tienes
            habilitados.
          </p>
        </div>

        <button
          type="button"
          onClick={cargarDashboard}
          disabled={cargando}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-bold text-emerald-900 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FaRotate className={cargando ? "animate-spin" : ""} size={13} />
          Actualizar
        </button>
      </section>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          No se pudo actualizar la información: {error}
        </div>
      )}

      {/* BANNER PRINCIPAL */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 p-7 text-white shadow-lg sm:p-10">
        <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full border-[35px] border-white/5" />
        <div className="absolute -bottom-24 right-52 h-64 w-64 rounded-full bg-amber-400/10 blur-2xl" />

        <div className="relative max-w-2xl">
          <p className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Azyra
          </p>

          <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
            Descubre · Explora · Conecta
          </p>

          <h3 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Tu espacio de trabajo
          </h3>

          <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-100 sm:text-base">
            Consulta la actividad de los servicios turísticos,
            acompaña las reservas y mantente al tanto de los eventos
            que has registrado.
          </p>

          <div className="mt-7 flex items-center gap-2">
            <span className="h-1 w-10 rounded-full bg-amber-400" />
            <span className="h-1 w-5 rounded-full bg-blue-400" />
            <span className="h-1 w-3 rounded-full bg-red-400" />
            <span className="h-1 w-2 rounded-full bg-white" />
          </div>
        </div>
      </section>

      {/* ESTADÍSTICAS */}
      <section>
        <div className="mb-5">
          <h3 className="text-xl font-bold text-emerald-950">
            Resumen de actividad
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Indicadores de los módulos habilitados para tu cuenta.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {permisos.servicios_leer && servicios && (
            <TarjetaEstadistica
              titulo="Servicios"
              valor={servicios.total}
              descripcion={`${servicios.activos} activos · ${servicios.inactivos} inactivos`}
              icono={FaMapLocationDot}
              color="bg-emerald-50 text-emerald-800"
              onClick={() => onCambiarSeccion("Servicios")}
            />
          )}

          {permisos.eventos_leer && eventos && (
            <TarjetaEstadistica
              titulo="Mis eventos"
              valor={eventos.total}
              descripcion={`${eventos.aprobados} aprobados · ${eventos.pendientes_aprobacion} pendientes de aprobación`}
              icono={FaCalendarDays}
              color="bg-amber-50 text-amber-800"
              onClick={() => onCambiarSeccion("Eventos")}
            />
          )}

          {permisos.reservas_leer && reservasServicios && (
            <TarjetaEstadistica
              titulo="Reservas de servicios"
              valor={reservasServicios.total}
              descripcion={`${reservasServicios.pendientes} pendientes · ${reservasServicios.confirmadas} confirmadas`}
              icono={FaCalendarCheck}
              color="bg-blue-50 text-blue-800"
              onClick={() => onCambiarSeccion("Reservas")}
            />
          )}

          {permisos.reservas_eventos_leer && reservasEventos && (
            <TarjetaEstadistica
              titulo="Reservas de eventos"
              valor={reservasEventos.total}
              descripcion={`${reservasEventos.pendientes} pendientes · ${reservasEventos.confirmadas} confirmadas`}
              icono={FaUsers}
              color="bg-violet-50 text-violet-800"
              onClick={() => onCambiarSeccion("Reservas")}
            />
          )}

          {permisos.mensajes_responder && mensajes && (
            <TarjetaEstadistica
              titulo="Mensajes"
              valor={mensajes.total}
              descripcion={`${mensajes.pendientes} pendientes · ${mensajes.respondidos} respondidos`}
              icono={FaEnvelope}
              color="bg-orange-50 text-orange-800"
              onClick={() => onCambiarSeccion("Mensajes")}
            />
          )}
        </div>

        {!Object.values(permisos).some(Boolean) && (
          <PanelVacio mensaje="Tu cuenta todavía no tiene permisos de consulta para mostrar estadísticas." />
        )}
      </section>

      {/* ESTADOS DE RESERVAS */}
      {(reservasServicios || reservasEventos) && (
        <section>
          <div className="mb-5">
            <h3 className="text-xl font-bold text-emerald-950">
              Estado de las reservas
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Distribución de las reservas que puedes consultar.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {reservasServicios && (
              <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                    <FaMapLocationDot />
                  </div>

                  <div>
                    <h4 className="font-bold text-emerald-950">
                      Servicios turísticos
                    </h4>
                    <p className="text-xs text-gray-500">
                      {reservasServicios.total} reservas en total
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-amber-50 p-3 text-center">
                    <p className="text-xl font-extrabold text-amber-800">
                      {reservasServicios.pendientes}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-amber-800">
                      Pendientes
                    </p>
                  </div>

                  <div className="rounded-xl bg-emerald-50 p-3 text-center">
                    <p className="text-xl font-extrabold text-emerald-800">
                      {reservasServicios.confirmadas}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-emerald-800">
                      Confirmadas
                    </p>
                  </div>

                  <div className="rounded-xl bg-red-50 p-3 text-center">
                    <p className="text-xl font-extrabold text-red-700">
                      {reservasServicios.canceladas}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-red-700">
                      Canceladas
                    </p>
                  </div>
                </div>
              </div>
            )}

            {reservasEventos && (
              <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-800">
                    <FaCalendarDays />
                  </div>

                  <div>
                    <h4 className="font-bold text-emerald-950">
                      Eventos turísticos
                    </h4>
                    <p className="text-xs text-gray-500">
                      {reservasEventos.total} reservas en total
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-amber-50 p-3 text-center">
                    <p className="text-xl font-extrabold text-amber-800">
                      {reservasEventos.pendientes}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-amber-800">
                      Pendientes
                    </p>
                  </div>

                  <div className="rounded-xl bg-emerald-50 p-3 text-center">
                    <p className="text-xl font-extrabold text-emerald-800">
                      {reservasEventos.confirmadas}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-emerald-800">
                      Confirmadas
                    </p>
                  </div>

                  <div className="rounded-xl bg-red-50 p-3 text-center">
                    <p className="text-xl font-extrabold text-red-700">
                      {reservasEventos.canceladas}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-red-700">
                      Canceladas
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* PRÓXIMAS RESERVAS */}
      {(permisos.reservas_leer || permisos.reservas_eventos_leer) && (
        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <FaClock className="text-emerald-800" />

                <h3 className="text-xl font-bold text-emerald-950">
                  Próximas reservas
                </h3>
              </div>

              <p className="mt-1 text-sm text-gray-500">
                Reservas pendientes o confirmadas con fecha futura.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onCambiarSeccion("Reservas")}
              className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 transition hover:text-emerald-950"
            >
              Ver reservas
              <FaArrowRight size={11} />
            </button>
          </div>

          {reservasProximas.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {reservasProximas.map((reserva) => (
                <div
                  key={`${reserva.tipo}-${reserva.id}`}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                      {reserva.tipo === "Servicio" ? (
                        <FaMapLocationDot />
                      ) : (
                        <FaCalendarDays />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-emerald-950">
                        {reserva.nombre || "Actividad sin nombre"}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {reserva.tipo} · Reserva #{reserva.id}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {FORMATO_FECHA(reserva.fecha)} · {reserva.personas}{" "}
                        {Number(reserva.personas) === 1 ? "persona" : "personas"}
                      </p>
                    </div>
                  </div>

                  <div className="sm:shrink-0">
                    <EstadoReserva estado={reserva.estado} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <PanelVacio mensaje="No hay próximas reservas para mostrar." />
          )}
        </section>
      )}

      {/* EVENTOS PROPIOS */}
      {permisos.eventos_leer && eventos && (
        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <FaCalendarDays className="text-emerald-800" />

                <h3 className="text-xl font-bold text-emerald-950">
                  Mis próximos eventos
                </h3>
              </div>

              <p className="mt-1 text-sm text-gray-500">
                Seguimiento de los eventos que has registrado.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onCambiarSeccion("Eventos")}
              className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 transition hover:text-emerald-950"
            >
              Ir a eventos
              <FaArrowRight size={11} />
            </button>
          </div>

          {eventos.proximos?.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {eventos.proximos.map((evento) => (
                <div
                  key={evento.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-bold text-emerald-950">
                      {evento.nombre}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {FORMATO_FECHA(evento.fecha)}
                    </p>

                    <p className="mt-1 text-xs font-semibold text-gray-600">
                      {FORMATO_MONEDA(evento.precio)}
                    </p>
                  </div>

                  <div>
                    {evento.aprobado ? (
                      <EstadoReserva estado="confirmada" />
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                        <FaHourglassHalf size={10} />
                        Pendiente de aprobación
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <PanelVacio mensaje="No tienes eventos propios próximos registrados." />
          )}
        </section>
      )}

      {/* MENSAJES */}
      {permisos.mensajes_responder && mensajes && (
        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-800">
                <FaEnvelope size={20} />
              </div>

              <div>
                <h3 className="font-bold text-emerald-950">
                  Mensajes de visitantes
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {mensajes.pendientes} mensajes pendientes de respuesta.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onCambiarSeccion("Mensajes")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
            >
              Revisar mensajes
              <FaArrowRight size={11} />
            </button>
          </div>
        </section>
      )}

      {/* ACCESOS RÁPIDOS */}
      <section>
        <div className="mb-5">
          <h3 className="text-xl font-bold text-emerald-950">
            Accesos rápidos
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Accede directamente a los módulos disponibles para tu cuenta.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {accesos.map((acceso) => {
            const Icono = acceso.icono;

            return (
              <button
                key={acceso.nombre}
                type="button"
                disabled={!acceso.permitido}
                onClick={() => onCambiarSeccion(acceso.seccion)}
                title={
                  acceso.permitido
                    ? `Ir a ${acceso.nombre}`
                    : "No tienes permiso para realizar esta acción."
                }
                className={`rounded-2xl border p-5 text-left transition ${
                  acceso.permitido
                    ? "border-emerald-100 bg-white shadow-sm hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md"
                    : "cursor-not-allowed border-gray-200 bg-gray-50 opacity-60"
                }`}
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                    acceso.permitido
                      ? "bg-[#DCE9DF] text-emerald-800"
                      : "bg-gray-200 text-gray-500"
                  }`}
                >
                  <Icono size={19} />
                </div>

                <h4 className="mt-4 font-bold text-emerald-950">
                  {acceso.nombre}
                </h4>

                <p className="mt-1 text-xs leading-relaxed text-gray-500">
                  {acceso.descripcion}
                </p>

                <p
                  className={`mt-4 text-xs font-bold ${
                    acceso.permitido
                      ? "text-emerald-800"
                      : "text-gray-500"
                  }`}
                >
                  {acceso.permitido
                    ? "Ir al módulo →"
                    : "Sin permiso de acceso"}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* PIE INFORMATIVO */}
      <div className="flex items-start gap-4 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
          <FaCompass size={19} />
        </div>

        <div>
          <h4 className="font-bold text-emerald-950">
            Tu espacio de trabajo en Azyra
          </h4>

          <p className="mt-1 text-sm leading-relaxed text-gray-500">
            La información que aparece en este panel depende de los
            permisos asignados a tu cuenta. Si necesitas acceder a otro
            módulo, solicita la autorización al administrador.
          </p>
        </div>
      </div>
    </div>
  );
}

export default ResumenEmpleado;
