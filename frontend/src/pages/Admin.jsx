
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaGaugeHigh,
  FaMapLocationDot,
  FaCalendarCheck,
  FaUsers,
  FaUserTie,
  FaBars,
  FaXmark,
  FaGlobe,
  FaRightFromBracket,
  FaChevronLeft,
  FaChevronRight,
  FaCalendarDays,
  FaEnvelope,
  FaRotateRight,
  FaClock,
  FaCircleCheck,
  FaMoneyBillWave,
  FaChartColumn,
  FaCircleExclamation,
  FaReceipt,
} from "react-icons/fa6";

import ServiciosAdmin from "../components/admin/servicios/ServiciosAdmin";
import ReservasAdmin from "../components/admin/reservas/ReservasAdmin";
import EmpleadosAdmin from "../components/admin/empleados/EmpleadosAdmin";
import UsuariosAdmin from "../components/admin/usuarios/UsuariosAdmin";
import EventosAdmin from "../components/admin/eventos/EventosAdmin";
import MensajesAdmin from "../components/admin/mensajes/MensajesAdmin";
import PedidosGestion from "../components/pedidos/PedidosGestion";

import { obtenerDashboardAdminAPI } from "../services/dashboardService";

const opciones = [
  { nombre: "Dashboard", icono: FaGaugeHigh },
  { nombre: "Servicios", icono: FaMapLocationDot },
  { nombre: "Reservas", icono: FaCalendarCheck },
  { nombre: "Pedidos", icono: FaReceipt },
  { nombre: "Empleados", icono: FaUserTie },
  { nombre: "Usuarios", icono: FaUsers },
  { nombre: "Eventos", icono: FaCalendarDays },
  { nombre: "Mensajes", icono: FaEnvelope },
];

const tarjetasResumen = [
  {
    nombre: "Servicios",
    descripcion: "Administra los servicios turísticos.",
    icono: FaMapLocationDot,
  },
  {
    nombre: "Reservas",
    descripcion: "Consulta y gestiona las reservas.",
    icono: FaCalendarCheck,
  },
  {
    nombre: "Empleados",
    descripcion: "Gestiona el equipo de trabajo.",
    icono: FaUserTie,
  },
  {
    nombre: "Usuarios",
    descripcion: "Consulta los usuarios registrados.",
    icono: FaUsers,
  },
];

const formatoNumero = (valor) =>
  new Intl.NumberFormat("es-CO").format(Number(valor) || 0);

const formatoMoneda = (valor) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(Number(valor) || 0);

const formatoFecha = (fecha) => {
  if (!fecha) return "Fecha no disponible";

  const fechaValida = new Date(fecha);

  if (Number.isNaN(fechaValida.getTime())) {
    return "Fecha no disponible";
  }

  return fechaValida.toLocaleDateString("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const normalizarTexto = (texto) => {
  if (!texto) return "";
  return String(texto).charAt(0).toUpperCase() + String(texto).slice(1);
};

function TarjetaEstadistica({
  titulo,
  valor,
  descripcion,
  icono: Icono,
  color = "emerald",
}) {
  const colores = {
    emerald: "bg-emerald-50 text-emerald-800",
    amber: "bg-amber-50 text-amber-700",
    blue: "bg-blue-50 text-blue-700",
    red: "bg-red-50 text-red-700",
  };

  return (
    <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-gray-500">{titulo}</p>

        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${colores[color]}`}>
          <Icono size={19} />
        </div>
      </div>

      <p className="mt-4 text-3xl font-extrabold tracking-tight text-emerald-950">
        {valor}
      </p>

      <p className="mt-1 text-xs text-gray-500">{descripcion}</p>
    </div>
  );
}

function IndicadorEstado({ nombre, cantidad, color }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="flex items-center gap-3">
        <span className={`h-3 w-3 rounded-full ${color}`} />
        <span className="text-sm text-gray-600">{nombre}</span>
      </div>

      <span className="font-bold text-emerald-950">
        {formatoNumero(cantidad)}
      </span>
    </div>
  );
}

function Admin() {
  const navigate = useNavigate();

  const [seccion, setSeccion] = useState("Dashboard");
  const [sidebarExpandido, setSidebarExpandido] = useState(true);
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  const [dashboard, setDashboard] = useState(null);
  const [cargandoDashboard, setCargandoDashboard] = useState(true);
  const [errorDashboard, setErrorDashboard] = useState("");
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let componenteActivo = true;

    const cargarDashboard = async () => {
      try {
        setCargandoDashboard(true);
        setErrorDashboard("");

        const datos = await obtenerDashboardAdminAPI();

        if (componenteActivo) {
          setDashboard(datos);
        }
      } catch (error) {
        if (componenteActivo) {
          setErrorDashboard(
            error.message || "No fue posible cargar el dashboard."
          );
        }
      } finally {
        if (componenteActivo) {
          setCargandoDashboard(false);
        }
      }
    };

    cargarDashboard();

    return () => {
      componenteActivo = false;
    };
  }, [recarga]);

  const cambiarSeccion = (nombre) => {
    setSeccion(nombre);
    setMenuMovilAbierto(false);
  };

const cerrarSesion = () => {
  localStorage.removeItem("sesion");
  sessionStorage.removeItem("sesion");

  // Avisar a la aplicación que la sesión cambió
  window.dispatchEvent(new Event("auth-change"));

  setMenuMovilAbierto(false);
  navigate("/", { replace: true });
};

  const renderizarDashboard = () => {
    if (cargandoDashboard && !dashboard) {
      return (
        <div className="flex min-h-[350px] flex-col items-center justify-center gap-4 rounded-3xl border border-emerald-100 bg-white">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-800" />

          <p className="text-sm font-medium text-gray-500">
            Cargando estadísticas de Azyra...
          </p>
        </div>
      );
    }

    if (errorDashboard && !dashboard) {
      return (
        <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <FaCircleExclamation className="mx-auto text-3xl text-red-500" />

          <h3 className="mt-4 text-lg font-bold text-emerald-950">
            No se pudo cargar el dashboard
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            {errorDashboard}
          </p>

          <button
            type="button"
            onClick={() => setRecarga((anterior) => anterior + 1)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
          >
            <FaRotateRight size={13} />
            Intentar nuevamente
          </button>
        </div>
      );
    }

    const usuarios = dashboard?.usuarios || {};
    const servicios = dashboard?.servicios || {};
    const eventos = dashboard?.eventos || {};
    const reservas = dashboard?.reservas || {};
    const ingresos = dashboard?.ingresos || {};
    const mensajes = dashboard?.mensajes || {};

    const actividad = Array.isArray(dashboard?.actividad_reciente)
      ? dashboard.actividad_reciente
      : [];

    const reservasPorMes = Array.isArray(reservas?.por_mes)
      ? reservas.por_mes
      : [];

    const distribucionRoles =
      usuarios?.distribucion_roles ||
      usuarios?.distribucion_por_rol ||
      usuarios?.por_rol ||
      [];

    const proximosEventos =
      eventos?.proximos_eventos ||
      eventos?.proximos ||
      [];

    const maximoReservas = Math.max(
      1,
      ...reservasPorMes.map((mes) => Number(mes.total) || 0)
    );

    return (
      <div className="space-y-8">

        {/* BIENVENIDA */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">
              Panel de administración
            </span>

            <h2 className="mt-4 text-2xl font-bold tracking-tight text-emerald-950 sm:text-3xl">
              Bienvenida a Azyra
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-500">
              Supervisa el funcionamiento de tu plataforma turística
              y consulta sus principales indicadores.
            </p>

            <p className="mt-2 text-xs text-gray-400">
              Última actualización:{" "}
              {dashboard?.fecha_actualizacion
                ? new Date(dashboard.fecha_actualizacion).toLocaleString("es-CO")
                : "No disponible"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setRecarga((anterior) => anterior + 1)}
            disabled={cargandoDashboard}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-bold text-emerald-900 shadow-sm transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FaRotateRight className={cargandoDashboard ? "animate-spin" : ""} />
            Actualizar datos
          </button>
        </section>

        {errorDashboard && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            No se pudieron actualizar los datos. Se muestran las últimas
            estadísticas cargadas.
          </div>
        )}

        {/* TARJETAS PRINCIPALES */}
        <section>
          <div className="mb-5">
            <h3 className="text-xl font-bold text-emerald-950">
              Resumen general
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Estado actual de los principales módulos de Azyra.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <TarjetaEstadistica
              titulo="Usuarios registrados"
              valor={formatoNumero(usuarios.total)}
              descripcion={`${formatoNumero(usuarios.activos)} activos · ${formatoNumero(usuarios.inactivos)} inactivos`}
              icono={FaUsers}
              color="emerald"
            />

            <TarjetaEstadistica
              titulo="Servicios"
              valor={formatoNumero(servicios.total)}
              descripcion={`${formatoNumero(servicios.activos)} servicios activos`}
              icono={FaMapLocationDot}
              color="blue"
            />

            <TarjetaEstadistica
              titulo="Reservas"
              valor={formatoNumero(reservas.total)}
              descripcion={`${formatoNumero(reservas.pendientes)} pendientes`}
              icono={FaCalendarCheck}
              color="amber"
            />

            <TarjetaEstadistica
              titulo="Ingresos estimados"
              valor={formatoMoneda(ingresos.total)}
              descripcion="Calculados con reservas confirmadas"
              icono={FaMoneyBillWave}
              color="emerald"
            />
          </div>
        </section>

        {/* SEGUNDA FILA */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

          {/* RESERVAS POR MES */}
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-emerald-950">
                  Reservas por mes
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Comportamiento de las reservas durante el año actual.
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                <FaChartColumn />
              </div>
            </div>

            {reservasPorMes.length > 0 ? (
              <>
                <div className="mt-7 flex h-52 items-end gap-2 border-b border-gray-100 pb-2">
                  {reservasPorMes.map((mes, indice) => {
                    const total = Number(mes.total) || 0;
                    const serviciosMes = Number(mes.servicios) || 0;
                    const eventosMes = Number(mes.eventos) || 0;

                    const altura = total > 0
                      ? Math.max((total / maximoReservas) * 100, 5)
                      : 2;

                    const alturaServicios = total > 0
                      ? (serviciosMes / total) * altura
                      : 0;

                    const alturaEventos = total > 0
                      ? (eventosMes / total) * altura
                      : 0;

                    const etiqueta =
                      mes.mes_nombre ||
                      mes.nombre ||
                      mes.mes ||
                      "";

                    return (
                      <div
                        key={`${etiqueta}-${indice}`}
                        className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2"
                        title={`${etiqueta}: ${total} reservas`}
                      >
                        <span className="text-[10px] font-bold text-gray-500">
                          {total || ""}
                        </span>

                        <div className="flex h-36 w-full items-end justify-center">
                          <div
                            className="flex w-full max-w-8 flex-col justify-end overflow-hidden rounded-t-md"
                            style={{ height: `${altura}%` }}
                          >
                            {eventosMes > 0 && (
                              <div
                                className="w-full bg-amber-400"
                                style={{
                                  height: `${(alturaEventos / altura) * 100}%`,
                                }}
                              />
                            )}

                            {serviciosMes > 0 && (
                              <div
                                className="w-full bg-emerald-700"
                                style={{
                                  height: `${(alturaServicios / altura) * 100}%`,
                                }}
                              />
                            )}
                          </div>
                        </div>

                        <span className="max-w-full truncate text-[10px] text-gray-500">
                          {etiqueta}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 flex flex-wrap gap-5">
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span className="h-3 w-3 rounded-sm bg-emerald-700" />
                    Servicios
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span className="h-3 w-3 rounded-sm bg-amber-400" />
                    Eventos
                  </div>
                </div>
              </>
            ) : (
              <p className="py-12 text-center text-sm text-gray-400">
                No hay información mensual disponible.
              </p>
            )}
          </div>

          {/* DISTRIBUCIÓN DE USUARIOS */}
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-emerald-950">
                  Usuarios por rol
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Distribución de las cuentas registradas.
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <FaUsers />
              </div>
            </div>

            <div className="mt-7 space-y-6">
              {distribucionRoles.length > 0 ? (
                distribucionRoles.map((rol, indice) => {
                  const cantidad = Number(rol.cantidad ?? rol.total ?? 0);
                  const porcentaje = usuarios.total > 0
                    ? (cantidad / usuarios.total) * 100
                    : 0;

                  const nombre = rol.rol || rol.nombre || rol.nombre_rol || "Otro";

                  const colores = [
                    "bg-emerald-700",
                    "bg-amber-400",
                    "bg-blue-500",
                    "bg-red-400",
                  ];

                  return (
                    <div key={`${nombre}-${indice}`}>
                      <div className="mb-2 flex justify-between gap-3 text-sm">
                        <span className="font-medium text-gray-700">
                          {normalizarTexto(nombre)}
                        </span>

                        <span className="font-bold text-emerald-950">
                          {formatoNumero(cantidad)}
                        </span>
                      </div>

                      <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${colores[indice % colores.length]}`}
                          style={{ width: `${porcentaje}%` }}
                        />
                      </div>

                      <p className="mt-1 text-right text-xs text-gray-400">
                        {porcentaje.toFixed(1)}%
                      </p>
                    </div>
                  );
                })
              ) : (
                <div className="space-y-5">
                  <IndicadorEstado
                    nombre="Clientes"
                    cantidad={usuarios.clientes}
                    color="bg-emerald-700"
                  />

                  <IndicadorEstado
                    nombre="Empleados"
                    cantidad={usuarios.empleados}
                    color="bg-amber-400"
                  />

                  <IndicadorEstado
                    nombre="Administradores"
                    cantidad={usuarios.administradores}
                    color="bg-blue-500"
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* TERCERA FILA */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

          {/* ESTADO DE RESERVAS */}
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <h3 className="font-bold text-emerald-950">
              Estado de reservas
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Resumen de todas las reservas.
            </p>

            <div className="mt-5 divide-y divide-gray-100">
              <IndicadorEstado
                nombre="Pendientes"
                cantidad={reservas.pendientes}
                color="bg-amber-400"
              />

              <IndicadorEstado
                nombre="Confirmadas"
                cantidad={reservas.confirmadas}
                color="bg-emerald-600"
              />

              <IndicadorEstado
                nombre="Canceladas"
                cantidad={reservas.canceladas}
                color="bg-red-400"
              />
            </div>

            <div className="mt-4 rounded-xl bg-emerald-50 p-4">
              <p className="text-xs text-emerald-700">
                Total de reservas
              </p>

              <p className="mt-1 text-2xl font-extrabold text-emerald-950">
                {formatoNumero(reservas.total)}
              </p>
            </div>
          </div>

          {/* INGRESOS */}
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <h3 className="font-bold text-emerald-950">
              Ingresos estimados
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Valores calculados con reservas confirmadas.
            </p>

            <p className="mt-6 text-2xl font-extrabold tracking-tight text-emerald-900">
              {formatoMoneda(ingresos.total)}
            </p>

            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-gray-500">
                  Servicios
                </span>

                <span className="text-sm font-bold text-emerald-950">
                  {formatoMoneda(ingresos.servicios)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-gray-500">
                  Eventos
                </span>

                <span className="text-sm font-bold text-emerald-950">
                  {formatoMoneda(ingresos.eventos)}
                </span>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-amber-100 bg-amber-50 p-3">
              <p className="text-xs leading-relaxed text-amber-800">
                Estos valores son estimaciones y no representan pagos
                verificados o recibidos.
              </p>
            </div>
          </div>

          {/* MENSAJES */}
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-bold text-emerald-950">
                Mensajes de contacto
              </h3>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <FaEnvelope />
              </div>
            </div>

            <p className="mt-6 text-3xl font-extrabold text-emerald-950">
              {formatoNumero(mensajes.total)}
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Mensajes recibidos
            </p>

            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-gray-500">
                  <FaClock className="text-amber-500" />
                  Pendientes
                </span>

                <span className="font-bold text-amber-700">
                  {formatoNumero(mensajes.pendientes)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-gray-500">
                  <FaCircleCheck className="text-emerald-600" />
                  Respondidos
                </span>

                <span className="font-bold text-emerald-800">
                  {formatoNumero(mensajes.respondidos)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => cambiarSeccion("Mensajes")}
              className="mt-6 w-full rounded-xl border border-emerald-200 px-4 py-3 text-sm font-bold text-emerald-900 transition hover:bg-emerald-50"
            >
              Ir a mensajes
            </button>
          </div>
        </section>

        {/* CUARTA FILA */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

          {/* PRÓXIMOS EVENTOS */}
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-emerald-950">
                  Próximos eventos
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Eventos programados y aprobados.
                </p>
              </div>

              <FaCalendarDays className="text-xl text-emerald-700" />
            </div>

            <div className="mt-5 space-y-3">
              {proximosEventos.length > 0 ? (
                proximosEventos.map((evento, indice) => (
                  <div
                    key={evento.id || indice}
                    className="flex items-center justify-between gap-4 rounded-xl border border-gray-100 p-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-emerald-950">
                        {evento.nombre || evento.titulo || "Evento"}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {formatoFecha(evento.fecha)}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                      {formatoMoneda(evento.precio)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="py-8 text-center text-sm text-gray-400">
                  No hay próximos eventos registrados.
                </p>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between rounded-xl bg-amber-50 p-4">
              <span className="text-sm text-amber-800">
                Pendientes de aprobación
              </span>

              <span className="text-xl font-extrabold text-amber-800">
                {formatoNumero(eventos.pendientes_aprobacion)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => cambiarSeccion("Eventos")}
              className="mt-4 w-full rounded-xl border border-emerald-200 px-4 py-3 text-sm font-bold text-emerald-900 transition hover:bg-emerald-50"
            >
              Administrar eventos
            </button>
          </div>

          {/* ACTIVIDAD RECIENTE */}
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-emerald-950">
                  Actividad reciente
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Últimos movimientos registrados en la plataforma.
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                <FaClock />
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {actividad.length > 0 ? (
                actividad.map((item, indice) => (
                  <div
                    key={item.id || indice}
                    className="flex gap-3 border-b border-gray-100 pb-4 last:border-0"
                  >
                    <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
                      {item.tipo?.toLowerCase().includes("reserva") ? (
                        <FaCalendarCheck size={14} />
                      ) : item.tipo?.toLowerCase().includes("mensaje") ? (
                        <FaEnvelope size={14} />
                      ) : (
                        <FaUsers size={14} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-relaxed text-gray-700">
                        {item.descripcion ||
                          item.detalle ||
                          item.tipo ||
                          "Actividad registrada"}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {formatoFecha(item.fecha || item.creado_en)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="py-8 text-center text-sm text-gray-400">
                  No hay actividad reciente disponible.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* ACCESOS RÁPIDOS */}
        <section>
          <div className="mb-5">
            <h3 className="text-xl font-bold text-emerald-950">
              Accesos rápidos
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Selecciona un módulo para administrar la plataforma.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {tarjetasResumen.map((tarjeta) => {
              const Icono = tarjeta.icono;

              return (
                <button
                  key={tarjeta.nombre}
                  type="button"
                  onClick={() => cambiarSeccion(tarjeta.nombre)}
                  className="group rounded-2xl border border-emerald-100 bg-white p-6 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg"
                >
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#DCE9DF] text-emerald-800 transition duration-300 group-hover:bg-emerald-900 group-hover:text-white">
                    <Icono size={21} />
                  </div>

                  <h4 className="font-bold text-emerald-950">
                    {tarjeta.nombre}
                  </h4>

                  <p className="mt-2 text-sm leading-relaxed text-gray-500">
                    {tarjeta.descripcion}
                  </p>

                  <div className="mt-5 flex items-center gap-2 text-xs font-bold text-emerald-800">
                    Ir al módulo
                    <FaChevronRight
                      size={10}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* PIE DEL DASHBOARD */}
        <div className="flex items-start gap-4 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <div>
            <h4 className="font-bold text-emerald-950">
              Azyra
            </h4>

            <p className="mt-1 text-sm leading-relaxed text-gray-500">
              Plataforma de gestión turística. Supervisa desde un solo
              lugar los servicios, las reservas, los eventos y los usuarios.
            </p>
          </div>
        </div>
      </div>
    );
  };

  const renderizarContenido = () => {
    switch (seccion) {
      case "Dashboard":
        return renderizarDashboard();

      case "Servicios":
        return <ServiciosAdmin />;

      case "Reservas":
        return <ReservasAdmin />;

      case "Pedidos":
        return <PedidosGestion />;

      case "Empleados":
        return <EmpleadosAdmin />;

      case "Usuarios":
        return <UsuariosAdmin />;

      case "Eventos":
        return <EventosAdmin />;

      case "Mensajes":
        return <MensajesAdmin />;

      default:
        return null;
    }
  };

  // SIDEBAR
  const renderizarSidebar = (esMovil = false) => {
    const mostrarTexto = sidebarExpandido || esMovil;

    return (
      <>
        <div
          className={`relative flex h-[88px] shrink-0 items-center border-b border-white/10 ${
            mostrarTexto ? "justify-center px-12" : "justify-center px-2"
          }`}
        >
          {mostrarTexto && (
            <div className="flex min-w-0 flex-col items-center text-center">
              <h1 className="whitespace-nowrap text-2xl font-extrabold tracking-tight text-white">
                Azyra
              </h1>

              <p className="mt-0.5 whitespace-nowrap text-[11px] font-medium tracking-wide text-emerald-200">
                PANEL ADMINISTRATIVO
              </p>
            </div>
          )}

          {esMovil ? (
            <button
              type="button"
              onClick={() => setMenuMovilAbierto(false)}
              aria-label="Cerrar menú"
              className="absolute right-4 flex h-8 w-8 items-center justify-center rounded-lg text-emerald-100 transition hover:bg-white/10 hover:text-white"
            >
              <FaXmark size={19} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarExpandido(!sidebarExpandido)}
              aria-label={
                sidebarExpandido
                  ? "Contraer menú lateral"
                  : "Expandir menú lateral"
              }
              title={sidebarExpandido ? "Contraer menú" : "Expandir menú"}
              className="absolute right-4 flex h-8 w-8 items-center justify-center rounded-lg text-emerald-200 transition hover:bg-white/10 hover:text-white"
            >
              {sidebarExpandido ? (
                <FaChevronLeft size={13} />
              ) : (
                <FaChevronRight size={13} />
              )}
            </button>
          )}
        </div>

        <nav className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-y-contain px-3 py-6 scrollbar-none">
          {mostrarTexto && (
            <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-300">
              Menú principal
            </p>
          )}

          {opciones.map((opcion) => {
            const Icono = opcion.icono;
            const activa = seccion === opcion.nombre;

            return (
              <button
                key={opcion.nombre}
                type="button"
                onClick={() => cambiarSeccion(opcion.nombre)}
                title={!mostrarTexto ? opcion.nombre : ""}
                aria-current={activa ? "page" : undefined}
                className={`group relative flex w-full items-center rounded-xl py-3 transition-all duration-200 ${
                  mostrarTexto ? "gap-3 px-4" : "justify-center px-2"
                } ${
                  activa
                    ? "bg-white/10 font-semibold text-white shadow-sm"
                    : "text-emerald-100 hover:bg-white/5 hover:text-white"
                }`}
              >
                {activa && (
                  <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-amber-400" />
                )}

                <Icono
                  size={18}
                  className={`shrink-0 transition ${
                    activa
                      ? "text-amber-300"
                      : "text-emerald-300 group-hover:text-white"
                  }`}
                />

                {mostrarTexto && (
                  <span className="whitespace-nowrap text-sm">
                    {opcion.nombre}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0 space-y-2 border-t border-white/10 p-3">
          <Link
            to="/"
            onClick={() => setMenuMovilAbierto(false)}
            title={!mostrarTexto ? "Volver al sitio web" : ""}
            className={`flex items-center rounded-xl py-3 text-white no-underline transition hover:bg-white/10 hover:text-white ${
              mostrarTexto ? "gap-3 px-4" : "justify-center px-2"
            }`}
          >
            <FaGlobe size={18} className="shrink-0 text-white" />

            {mostrarTexto && (
              <span className="whitespace-nowrap text-sm font-medium text-white">
                Volver al sitio web
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={cerrarSesion}
            title={!mostrarTexto ? "Cerrar sesión" : ""}
            className={`flex w-full items-center rounded-xl py-3 text-red-200 transition hover:bg-red-500/15 hover:text-red-100 ${
              mostrarTexto ? "gap-3 px-4" : "justify-center px-2"
            }`}
          >
            <FaRightFromBracket size={18} className="shrink-0" />

            {mostrarTexto && (
              <span className="whitespace-nowrap text-sm font-medium">
                Cerrar sesión
              </span>
            )}
          </button>

          {mostrarTexto && (
            <div className="border-t border-white/10 px-3 pt-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                Azyra
              </p>

              <p className="mt-1 text-xs text-emerald-200">
                Gestión turística nacional
              </p>
            </div>
          )}
        </div>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-[#F5F8F5]">
      {menuMovilAbierto && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => setMenuMovilAbierto(false)}
          className="fixed inset-0 z-40 bg-emerald-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-30 hidden h-screen flex-col bg-emerald-950 text-white shadow-xl transition-all duration-300 lg:flex ${
          sidebarExpandido ? "w-72" : "w-20"
        }`}
      >
        {renderizarSidebar()}
      </aside>

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-72 flex-col bg-emerald-950 text-white shadow-2xl transition-transform duration-300 lg:hidden ${
          menuMovilAbierto ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {renderizarSidebar(true)}
      </aside>

      <div
        className={`min-h-screen transition-all duration-300 ${
          sidebarExpandido ? "lg:ml-72" : "lg:ml-20"
        }`}
      >
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-emerald-100 bg-white/95 px-5 shadow-sm backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setMenuMovilAbierto(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-emerald-900 transition hover:bg-emerald-50 lg:hidden"
              aria-label="Abrir menú"
            >
              <FaBars size={21} />
            </button>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-emerald-600">
                Azyra
              </p>

              <h2 className="text-lg font-bold text-emerald-950">
                {seccion}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-emerald-100 bg-[#DCE9DF] font-bold text-emerald-900">
              A
            </div>

            <div className="hidden flex-col items-center text-center sm:flex">
              <p className="text-sm font-bold leading-none text-emerald-950">
                Administrador
              </p>

              <p className="mt-1 text-xs leading-none text-gray-500">
                Gestión de plataforma
              </p>
            </div>
          </div>
        </header>

        <main className="p-5 sm:p-8">
          {renderizarContenido()}
        </main>
      </div>
    </div>
  );
}

export default Admin;
