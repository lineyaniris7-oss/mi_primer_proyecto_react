
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  FaMountainSun,
  FaGaugeHigh,
  FaCalendarCheck,
  FaUser,
  FaGlobe,
  FaBars,
  FaXmark,
  FaChevronLeft,
  FaChevronRight,
  FaRightFromBracket,
  FaCompass,
} from "react-icons/fa6";

import { obtenerSesion } from "../services/authService";

import ResumenCliente from "../components/cliente/ResumenCliente";
import MisReservas from "../components/cliente/MisReservas";
import MisDatos from "../components/cliente/MisDatos";

const opciones = [
  { nombre: "Resumen", icono: FaGaugeHigh },
  { nombre: "Mis reservas", icono: FaCalendarCheck },
  { nombre: "Mis datos", icono: FaUser },
];

function Cliente() {
  const navigate = useNavigate();
  const location = useLocation();

  const usuario = obtenerSesion()?.usuario;

  const [seccion, setSeccion] = useState(() =>
  location.state?.abrirMisReservas
    ? "Mis reservas"
    : "Resumen"
);
  const [sidebarExpandido, setSidebarExpandido] = useState(true);
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  const cambiarSeccion = (nombre) => {
    setSeccion(nombre);
    setMenuMovilAbierto(false);
  };

  const cerrarSesion = () => {
    localStorage.removeItem("sesion");
    sessionStorage.removeItem("sesion");

    setMenuMovilAbierto(false);
    navigate("/", { replace: true });
  };

  const renderizarContenido = () => {
    switch (seccion) {
      case "Resumen":
        return (
          <ResumenCliente
            usuario={usuario}
            onVerReservas={() => cambiarSeccion("Mis reservas")}
          />
        );

      case "Mis reservas":
        return <MisReservas />;

      case "Mis datos":
        return <MisDatos usuario={usuario} />;

      default:
        return null;
    }
  };

  const renderizarSidebar = (esMovil = false) => {
    const mostrarTexto = sidebarExpandido || esMovil;

    return (
      <>
        {/* Encabezado del sidebar */}
        <div
          className={`flex h-20 items-center border-b border-white/10 ${
            mostrarTexto ? "justify-between px-6" : "justify-center px-2"
          }`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <FaMountainSun
              size={30}
              className="shrink-0 text-emerald-400"
            />

            {mostrarTexto && (
              <div className="min-w-0">
                <h1 className="whitespace-nowrap text-lg font-bold">
                  Antioquia
                </h1>

                <p className="whitespace-nowrap text-xs text-emerald-200">
                  Panel de cliente
                </p>
              </div>
            )}
          </div>

          {esMovil && (
            <button
              type="button"
              onClick={() => setMenuMovilAbierto(false)}
              className="text-white"
              aria-label="Cerrar menú"
            >
              <FaXmark size={22} />
            </button>
          )}
        </div>

        {/* Navegación */}
        <nav className="flex-1 space-y-2 overflow-y-auto px-3 py-6">
          {mostrarTexto && (
            <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-emerald-300">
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
                className={`flex w-full items-center rounded-xl py-3 transition ${
                  mostrarTexto
                    ? "gap-3 px-4"
                    : "justify-center px-2"
                } ${
                  activa
                    ? "bg-emerald-700 font-semibold text-white shadow-md"
                    : "text-emerald-100 hover:bg-white/10"
                }`}
              >
                <Icono size={19} className="shrink-0" />

                {mostrarTexto && (
                  <span className="whitespace-nowrap">
                    {opcion.nombre}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Acciones inferiores */}
        <div className="space-y-2 border-t border-white/10 p-3">
          <Link
            to="/"
            onClick={() => setMenuMovilAbierto(false)}
            title={!mostrarTexto ? "Volver al sitio web" : ""}
            className={`flex items-center rounded-xl py-3 text-emerald-100 no-underline transition hover:bg-white/10 hover:text-white ${
              mostrarTexto ? "gap-3 px-4" : "justify-center px-2"
            }`}
          >
            <FaGlobe size={19} className="shrink-0" />

            {mostrarTexto && (
              <span className="whitespace-nowrap text-sm font-medium">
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
            <FaRightFromBracket size={19} className="shrink-0" />

            {mostrarTexto && (
              <span className="whitespace-nowrap text-sm font-medium">
                Cerrar sesión
              </span>
            )}
          </button>

          {mostrarTexto && (
            <div className="mt-3 border-t border-white/10 px-3 pt-4">
              <p className="text-xs text-emerald-300">
                Sistema de gestión turística
              </p>

              <p className="mt-1 text-sm font-medium text-white">
                Turismo de Antioquia
              </p>
            </div>
          )}
        </div>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Fondo oscuro del menú móvil */}
      {menuMovilAbierto && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => setMenuMovilAbierto(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Sidebar de escritorio */}
      <aside
        className={`fixed left-0 top-0 z-30 hidden h-screen flex-col bg-emerald-950 text-white shadow-xl transition-all duration-300 lg:flex ${
          sidebarExpandido ? "w-72" : "w-20"
        }`}
      >
        {renderizarSidebar()}

        <button
          type="button"
          onClick={() => setSidebarExpandido(!sidebarExpandido)}
          aria-label={
            sidebarExpandido
              ? "Contraer menú lateral"
              : "Expandir menú lateral"
          }
          title={sidebarExpandido ? "Contraer menú" : "Expandir menú"}
          className="absolute -right-3 top-24 flex h-7 w-7 items-center justify-center rounded-full border border-emerald-800 bg-white text-emerald-900 shadow-md transition hover:bg-emerald-100"
        >
          {sidebarExpandido ? (
            <FaChevronLeft size={11} />
          ) : (
            <FaChevronRight size={11} />
          )}
        </button>
      </aside>

      {/* Sidebar móvil */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-72 flex-col bg-emerald-950 text-white shadow-xl transition-transform duration-300 lg:hidden ${
          menuMovilAbierto ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {renderizarSidebar(true)}
      </aside>

      {/* Contenido principal */}
      <div
        className={`min-h-screen transition-all duration-300 ${
          sidebarExpandido ? "lg:ml-72" : "lg:ml-20"
        }`}
      >
        {/* Barra superior */}
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-gray-200 bg-white px-5 shadow-sm sm:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setMenuMovilAbierto(true)}
              className="text-gray-700 transition hover:text-emerald-700 lg:hidden"
              aria-label="Abrir menú"
            >
              <FaBars size={22} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-gray-800">
                {seccion}
              </h2>

              <p className="hidden text-xs text-gray-500 sm:block">
                Panel de cliente
              </p>
            </div>
          </div>

          {/* Información del cliente */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold uppercase text-emerald-800">
              {usuario?.nombre?.charAt(0) || "C"}
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-gray-800">
                {usuario?.nombre || "Cliente"}
              </p>

              <p className="text-xs text-gray-500">
                Cliente
              </p>
            </div>
          </div>
        </header>

        {/* Contenido de cada sección */}
        <main className="min-w-0 p-5 sm:p-8">
          {renderizarContenido()}
        </main>
      </div>
    </div>
  );
}

export default Cliente;
