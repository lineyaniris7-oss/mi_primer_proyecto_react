
import { useState } from "react";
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
} from "react-icons/fa6";

import ServiciosAdmin from "../components/admin/servicios/ServiciosAdmin";
import ReservasAdmin from "../components/admin/reservas/ReservasAdmin";
import EmpleadosAdmin from "../components/admin/empleados/EmpleadosAdmin";
import UsuariosAdmin from "../components/admin/usuarios/UsuariosAdmin";
import EventosAdmin from "../components/admin/eventos/EventosAdmin";
import MensajesAdmin from "../components/admin/mensajes/MensajesAdmin";

const opciones = [
  { nombre: "Dashboard", icono: FaGaugeHigh },
  { nombre: "Servicios", icono: FaMapLocationDot },
  { nombre: "Reservas", icono: FaCalendarCheck },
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

function Admin() {
  const navigate = useNavigate();

  const [seccion, setSeccion] = useState("Dashboard");
  const [sidebarExpandido, setSidebarExpandido] = useState(true);
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  const cambiarSeccion = (nombre) => {
    setSeccion(nombre);
    setMenuMovilAbierto(false);
  };

  // CERRAR SESIÓN
  const cerrarSesion = () => {
    localStorage.removeItem("sesion");
    sessionStorage.removeItem("sesion");

    setMenuMovilAbierto(false);
    navigate("/", { replace: true });
  };

  // MOSTRAR CONTENIDO
  const renderizarContenido = () => {
    switch (seccion) {
      case "Dashboard":
        return (
          <div className="space-y-8">
            {/* Bienvenida */}
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">
                Panel de administración
              </span>

              <h2 className="mt-4 text-2xl font-bold tracking-tight text-emerald-950 sm:text-3xl">
                Bienvenida a Azyra
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-500">
                Administra y supervisa los servicios, las reservas,
                los eventos y los usuarios de la plataforma.
              </p>
            </div>

            {/* Banner principal */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 p-7 text-white shadow-lg sm:p-10">
              <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full border-[35px] border-white/5" />

              <div className="absolute -bottom-24 right-52 h-64 w-64 rounded-full bg-amber-400/10 blur-2xl" />

              <div className="relative max-w-2xl">
                <p className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                  Azyra
                </p>

                <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
                  Descubre · Explora · Conecta
                </p>

                <h3 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                  Bienvenida a tu espacio de gestión
                </h3>

                <p className="mt-4 max-w-xl text-sm leading-7 text-emerald-100 sm:text-base">
                  Un espacio para gestionar y dar vida a las experiencias
                  turísticas. Controla tu plataforma desde un solo lugar.
                </p>

                <div className="mt-7 flex items-center gap-2">
                  <span className="h-1 w-10 rounded-full bg-amber-400" />
                  <span className="h-1 w-5 rounded-full bg-blue-400" />
                  <span className="h-1 w-3 rounded-full bg-red-400" />
                  <span className="h-1 w-2 rounded-full bg-white" />
                </div>
              </div>
            </section>

            {/* Accesos rápidos */}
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

            {/* Información inferior */}
            <div className="flex items-start gap-4 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <div>
                <h4 className="font-bold text-emerald-950">
                  Azyra
                </h4>

                <p className="mt-1 text-sm leading-relaxed text-gray-500">
                  Plataforma de gestión turística. Utiliza el menú lateral
                  para acceder a las herramientas administrativas.
                </p>
              </div>
            </div>
          </div>
        );

      case "Servicios":
        return <ServiciosAdmin />;

      case "Reservas":
        return <ReservasAdmin />;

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
        {/* ENCABEZADO DEL SIDEBAR */}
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

          {/* BOTÓN INTERNO PARA CONTRAER O CERRAR */}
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
              title={
                sidebarExpandido
                  ? "Contraer menú"
                  : "Expandir menú"
              }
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

        {/* NAVEGACIÓN */}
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
                  mostrarTexto
                    ? "gap-3 px-4"
                    : "justify-center px-2"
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

        {/* OPCIONES INFERIORES */}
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
      {/* FONDO DEL MENÚ MÓVIL */}
      {menuMovilAbierto && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => setMenuMovilAbierto(false)}
          className="fixed inset-0 z-40 bg-emerald-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* SIDEBAR DE ESCRITORIO */}
      <aside
        className={`fixed left-0 top-0 z-30 hidden h-screen flex-col bg-emerald-950 text-white shadow-xl transition-all duration-300 lg:flex ${
          sidebarExpandido ? "w-72" : "w-20"
        }`}
      >
        {renderizarSidebar()}
      </aside>

      {/* SIDEBAR MÓVIL */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-72 flex-col bg-emerald-950 text-white shadow-2xl transition-transform duration-300 lg:hidden ${
          menuMovilAbierto
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        {renderizarSidebar(true)}
      </aside>

      {/* ÁREA PRINCIPAL */}
      <div
        className={`min-h-screen transition-all duration-300 ${
          sidebarExpandido ? "lg:ml-72" : "lg:ml-20"
        }`}
      >
        {/* BARRA SUPERIOR */}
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

          {/* PERFIL ADMINISTRADOR */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-emerald-100 bg-[#DCE9DF] font-bold text-emerald-900">
              A
            </div>

            <div className="hidden flex-col items-center text-center sm:flex">
              <p className="text-sm font-bold leading-none text-emerald-950">
                Administrador
              </p>

              <p className="mt-0 text-xs leading-none text-gray-500">
                Gestión de plataforma
              </p>
            </div>
          </div>
        </header>

        {/* CONTENIDO */}
        <main className="p-5 sm:p-8">
          {renderizarContenido()}
        </main>
      </div>
    </div>
  );
}

export default Admin;
