
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  FaGaugeHigh,
  FaCalendarCheck,
  FaUser,
  FaGlobe,
  FaBars,
  FaXmark,
  FaChevronLeft,
  FaChevronRight,
  FaRightFromBracket,
  FaEnvelope,
  FaCartShopping,
  FaReceipt,
} from "react-icons/fa6";

import { obtenerSesion } from "../services/authService";

import ResumenCliente from "../components/cliente/ResumenCliente";
import MisReservas from "../components/cliente/MisReservas";
import MisDatos from "../components/cliente/MisDatos";
import MensajesCliente from "../components/cliente/MensajesCliente";
import Carrito from "./Carrito";
import MisPedidos from "./MisPedidos";

const opciones = [
  { nombre: "Dashboard", icono: FaGaugeHigh },
  { nombre: "Mis reservas", icono: FaCalendarCheck },
  { nombre: "Mis datos", icono: FaUser },
  { nombre: "Mensajes", icono: FaEnvelope },
  { nombre: "Carrito", icono: FaCartShopping },
  { nombre: "Mis pedidos", icono: FaReceipt },
];

function Cliente() {
  const navigate = useNavigate();
  const location = useLocation();

  const [usuario, setUsuario] = useState(
    () => obtenerSesion()?.usuario || null
  );

  const [seccion, setSeccion] = useState(() =>
    location.state?.seccion ||
    (location.state?.abrirMisReservas ? "Mis reservas" : "Dashboard")
  );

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

  // Avisar a la aplicación que la sesión cambió
  window.dispatchEvent(new Event("auth-change"));

  setMenuMovilAbierto(false);
  navigate("/", { replace: true });
};

  // MOSTRAR CONTENIDO
  const renderizarContenido = () => {
    switch (seccion) {
      case "Dashboard":
        return (
          <ResumenCliente
            usuario={usuario}
            onVerReservas={() => cambiarSeccion("Mis reservas")}
          />
        );

      case "Mis reservas":
        return <MisReservas />;

      case "Mis datos":
        return (
          <MisDatos
            usuario={usuario}
            onUsuarioActualizado={setUsuario}
          />
        );

      case "Mensajes":
        return <MensajesCliente />;

      case "Carrito":
        return <Carrito />;

      case "Mis pedidos":
        return <MisPedidos />;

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
                PANEL DE CLIENTE
              </p>
            </div>
          )}

          {/* BOTÓN PARA CONTRAER O CERRAR */}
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

        {/* ACCIONES INFERIORES */}
        <div className="shrink-0 space-y-2 border-t border-white/10 p-3">
          {/* VOLVER AL SITIO WEB */}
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

          {/* CERRAR SESIÓN */}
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

          {/* PIE DEL SIDEBAR */}
          {mostrarTexto && (
            <div className="border-t border-white/10 px-3 pt-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                Azyra
              </p>

              <p className="mt-1 text-xs text-emerald-200">
                Tu espacio de turismo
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

      {/* CONTENIDO PRINCIPAL */}
      <div
        className={`min-h-screen transition-all duration-300 ${
          sidebarExpandido ? "lg:ml-72" : "lg:ml-20"
        }`}
      >
        {/* BARRA SUPERIOR */}
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-emerald-100 bg-white/95 px-5 shadow-sm backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-4">
            {/* BOTÓN MENÚ MÓVIL */}
            <button
              type="button"
              onClick={() => setMenuMovilAbierto(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-emerald-900 transition hover:bg-emerald-50 lg:hidden"
              aria-label="Abrir menú"
            >
              <FaBars size={21} />
            </button>

            {/* SECCIÓN ACTUAL */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-emerald-600">
                Azyra
              </p>

              <h2 className="text-lg font-bold text-emerald-950">
                {seccion}
              </h2>
            </div>
          </div>

          {/* PERFIL DEL CLIENTE */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-emerald-100 bg-[#DCE9DF] font-bold uppercase text-emerald-900">
              {usuario?.nombre?.charAt(0) || "C"}
            </div>

            <div className="hidden flex-col items-center text-center sm:flex">
              <p className="text-sm font-bold leading-none text-emerald-950">
                {usuario?.nombre || "Cliente"}
              </p>

              <p className="mt-0 text-xs leading-none text-gray-500">
                Cliente
              </p>
            </div>
          </div>
        </header>

        {/* CONTENIDO DE CADA SECCIÓN */}
        <main className="min-w-0 p-5 sm:p-8">
          {renderizarContenido()}
        </main>
      </div>
    </div>
  );
}

export default Cliente;
