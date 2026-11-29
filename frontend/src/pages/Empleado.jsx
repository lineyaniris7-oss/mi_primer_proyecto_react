
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaMountainSun,
  FaGaugeHigh,
  FaMapLocationDot,
  FaCalendarCheck,
  FaCalendarDays,
  FaGlobe,
  FaBars,
  FaXmark,
  FaChevronLeft,
  FaChevronRight,
  FaRightFromBracket,
} from "react-icons/fa6";

import ServiciosAdmin from "../components/admin/servicios/ServiciosAdmin";
import ReservasEmpleado from "../components/empleado/ReservasEmpleado";
import EventosEmpleado from "../components/empleado/EventosEmpleado";

const opciones = [
  { nombre: "Resumen", icono: FaGaugeHigh },
  { nombre: "Servicios", icono: FaMapLocationDot },
  { nombre: "Eventos", icono: FaCalendarDays },
  { nombre: "Reservas", icono: FaCalendarCheck },
];

function Empleado() {
  const navigate = useNavigate();

  const [seccion, setSeccion] = useState("Resumen");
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
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Bienvenido al panel de empleado
              </h2>

              <p className="mt-2 text-gray-500">
                Desde aquí puedes consultar y gestionar servicios,
                eventos y reservas turísticas.
              </p>
            </div>

            <section className="rounded-2xl bg-gradient-to-r from-emerald-900 to-emerald-600 p-7 text-white shadow-lg sm:p-9">
              <div className="flex items-center gap-3">
                <FaMountainSun
                  size={34}
                  className="text-emerald-200"
                />

                <h3 className="text-2xl font-bold">
                  Turismo en Colombia
                </h3>
              </div>

              <p className="mt-4 max-w-2xl leading-relaxed text-emerald-50">
                Gestiona los servicios turísticos, registra eventos
                y acompaña el proceso de reservas de los visitantes.
              </p>
            </section>

            <section>
              <h3 className="mb-5 text-lg font-bold text-gray-800">
                Accesos rápidos
              </h3>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    nombre: "Servicios",
                    descripcion:
                      "Consulta y gestiona servicios turísticos",
                    icono: FaMapLocationDot,
                  },
                  {
                    nombre: "Eventos",
                    descripcion:
                      "Consulta y registra eventos turísticos",
                    icono: FaCalendarDays,
                  },
                  {
                    nombre: "Reservas",
                    descripcion:
                      "Consulta y actualiza reservas",
                    icono: FaCalendarCheck,
                  },
                ].map((tarjeta) => {
                  const Icono = tarjeta.icono;

                  return (
                    <button
                      key={tarjeta.nombre}
                      type="button"
                      onClick={() => cambiarSeccion(tarjeta.nombre)}
                      className="rounded-xl border border-gray-100 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                        <Icono size={22} />
                      </div>

                      <h4 className="font-bold text-gray-800">
                        {tarjeta.nombre}
                      </h4>

                      <p className="mt-2 text-sm text-gray-500">
                        {tarjeta.descripcion}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        );

      case "Servicios":
        return <ServiciosAdmin />;

      case "Eventos":
        return <EventosEmpleado />;

      case "Reservas":
        return <ReservasEmpleado />;

      default:
        return null;
    }
  };

  const renderizarSidebar = (esMovil = false) => {
    const mostrarTexto = sidebarExpandido || esMovil;

    return (
      <>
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
                  Colombia
                </h1>

                <p className="whitespace-nowrap text-xs text-emerald-200">
                  Panel de empleado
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
                Turismo en Colombia
              </p>
            </div>
          )}
        </div>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {menuMovilAbierto && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => setMenuMovilAbierto(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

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

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-72 flex-col bg-emerald-950 text-white shadow-xl transition-transform duration-300 lg:hidden ${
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
                Panel de empleado
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-800">
              E
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-gray-800">
                Empleado
              </p>

              <p className="text-xs text-gray-500">
                Gestión de servicios, eventos y reservas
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

export default Empleado;
