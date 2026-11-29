
import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  FaMountainSun,
  FaBars,
  FaXmark,
  FaGaugeHigh,
} from "react-icons/fa6";

import {
  obtenerSesion,
  obtenerUsuarioActualAPI,
} from "../services/authService";

const Header = () => {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [usuario, setUsuario] = useState(
    () => obtenerSesion()?.usuario || null
  );

  const location = useLocation();

  useEffect(() => {
    let activo = true;

    const verificarSesion = async () => {
      const sesion = obtenerSesion();

      if (!sesion?.access_token) {
        if (activo) setUsuario(null);
        return;
      }

      try {
        const datosUsuario = await obtenerUsuarioActualAPI();

        if (activo) {
          setUsuario(datosUsuario);
        }
      } catch {
        if (activo) {
          setUsuario(null);
        }
      }
    };

    verificarSesion();

    return () => {
      activo = false;
    };
  }, [location]);

  const cerrarMenu = () => setMenuAbierto(false);

  // Determinar el panel según el rol.
  const rutaPanel =
    usuario?.rol === "Administrador"
      ? "/admin"
      : usuario?.rol === "Empleado"
        ? "/empleado"
        : usuario?.rol === "Cliente"
          ? "/cliente"
          : null;

  const nombrePanel =
    usuario?.rol === "Administrador"
      ? "Panel administrativo"
      : usuario?.rol === "Empleado"
        ? "Panel de empleado"
        : usuario?.rol === "Cliente"
          ? "Mi cuenta"
          : null;

  // Obtener únicamente el primer nombre.
  const primerNombre =
    usuario?.nombre?.trim().split(/\s+/)[0] || "Usuario";

  // Convertir el rol a mayúsculas.
  const rolMostrar = usuario?.rol?.toUpperCase();

  const claseEnlace = ({ isActive }) =>
    `relative block px-3 py-2 text-sm font-semibold no-underline
    text-white transition-all duration-300
    after:content-[''] after:absolute after:left-3 after:right-3
    after:bottom-0 after:h-[2px] after:bg-emerald-400
    after:rounded-full after:transition-transform after:duration-300
    ${
      isActive
        ? "after:scale-x-100"
        : "after:scale-x-0 hover:after:scale-x-100"
    }`;

  const claseLogin =
    "flex items-center justify-center px-5 py-2.5 rounded-lg " +
    "text-sm font-bold no-underline transition-all duration-300 " +
    "bg-emerald-400 text-black hover:bg-white hover:text-emerald-900";

  const clasePanel =
    "flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg " +
    "text-sm font-bold text-emerald-950 bg-emerald-300 " +
    "hover:bg-white transition-all duration-300 no-underline";

  // Saludo y rol del usuario.
  const informacionUsuario = (
    <div className="flex flex-col px-2">
      <span className="text-sm font-semibold text-white">
        Hola, {primerNombre}
      </span>

      <span className="text-[10px] font-bold tracking-wider text-emerald-300">
        {rolMostrar}
      </span>
    </div>
  );

  return (
    <header className="fixed top-0 left-0 z-50 w-full bg-emerald-950 shadow-md">
      <nav className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between px-4 sm:px-6">

        {/* LOGO */}
        <NavLink
          to="/"
          onClick={cerrarMenu}
          className="flex shrink-0 items-center gap-2 text-white no-underline"
        >
          <FaMountainSun className="text-2xl text-emerald-300 sm:text-3xl" />

          <span className="whitespace-nowrap text-base font-bold sm:text-lg">
            Mi galería de paisajes
          </span>
        </NavLink>

        {/* MENÚ PARA COMPUTADORES */}
        <div className="hidden items-center gap-3 md:flex">
          <NavLink to="/" end className={claseEnlace}>
            Inicio
          </NavLink>

          <NavLink to="/nosotros" className={claseEnlace}>
            Nosotros
          </NavLink>

          <NavLink to="/servicios" className={claseEnlace}>
            Servicios
          </NavLink>

          <NavLink to="/eventos" className={claseEnlace}>
            Eventos
          </NavLink>

          <NavLink to="/contacto" className={claseEnlace}>
            Contacto
          </NavLink>

          {usuario ? (
            <>
              {informacionUsuario}

              {rutaPanel && (
                <NavLink to={rutaPanel} className={clasePanel}>
                  <FaGaugeHigh />
                  {nombrePanel}
                </NavLink>
              )}
            </>
          ) : (
            <NavLink to="/login" className={claseLogin}>
              Iniciar sesión
            </NavLink>
          )}
        </div>

        {/* BOTÓN HAMBURGUESA */}
        <button
          type="button"
          onClick={() => setMenuAbierto(!menuAbierto)}
          aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuAbierto}
          className="p-2 text-2xl text-white md:hidden"
        >
          {menuAbierto ? <FaXmark /> : <FaBars />}
        </button>
      </nav>

      {/* MENÚ PARA CELULARES */}
      {menuAbierto && (
        <div className="border-t border-emerald-800 bg-emerald-950 px-5 py-4 shadow-lg md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink
              to="/"
              end
              className={claseEnlace}
              onClick={cerrarMenu}
            >
              Inicio
            </NavLink>

            <NavLink
              to="/nosotros"
              className={claseEnlace}
              onClick={cerrarMenu}
            >
              Nosotros
            </NavLink>

            <NavLink
              to="/servicios"
              className={claseEnlace}
              onClick={cerrarMenu}
            >
              Servicios
            </NavLink>

            <NavLink
              to="/eventos"
              className={claseEnlace}
              onClick={cerrarMenu}
            >
              Eventos
            </NavLink>

            <NavLink
              to="/contacto"
              className={claseEnlace}
              onClick={cerrarMenu}
            >
              Contacto
            </NavLink>

            {usuario ? (
              <>
                {informacionUsuario}

                {rutaPanel && (
                  <NavLink
                    to={rutaPanel}
                    onClick={cerrarMenu}
                    className={clasePanel}
                  >
                    <FaGaugeHigh />
                    {nombrePanel}
                  </NavLink>
                )}
              </>
            ) : (
              <NavLink
                to="/login"
                className={claseLogin}
                onClick={cerrarMenu}
              >
                Iniciar sesión
              </NavLink>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
