
import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  FaBars,
  FaXmark,
  FaGaugeHigh,
} from "react-icons/fa6";

import logoAzyra from "../assets/images/azyra2.png";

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

      if (sesion.usuario && activo) {
        setUsuario(sesion.usuario);
      }

      try {
        const datosUsuario = await obtenerUsuarioActualAPI();

        if (activo) {
          setUsuario(datosUsuario);
        }
      } catch (error) {
        console.error("Error al obtener el usuario:", error);

        if (activo && !sesion.usuario) {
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

  const rutaPanel =
    usuario?.rol === "Administrador"
      ? "/admin"
      : usuario?.rol === "Empleado"
        ? "/empleado"
        : usuario?.rol === "Cliente"
          ? "/cliente"
          : null;

  const primerNombre =
    typeof usuario?.nombre === "string" && usuario.nombre.trim()
      ? usuario.nombre.trim().split(/\s+/)[0]
      : "Usuario";

  const rolMostrar = usuario?.rol?.toUpperCase();

  // Enlaces del menú.
  const claseEnlace = ({ isActive }) =>
    `relative block px-3 py-2 text-sm font-bold no-underline
    text-black transition-all duration-300
    after:content-[''] after:absolute after:left-3 after:right-3
    after:bottom-0 after:h-[3px] after:bg-emerald-800
    after:rounded-full after:transition-transform after:duration-300
    ${
      isActive
        ? "after:scale-x-100"
        : "after:scale-x-0 hover:after:scale-x-100"
    }`;

  // Botón de inicio de sesión.
  const claseLogin =
    "flex items-center justify-center px-5 py-2.5 rounded-xl " +
    "text-sm font-bold no-underline transition-all duration-300 " +
    "bg-emerald-900 text-white hover:bg-emerald-950 " +
    "shadow-sm hover:shadow-md";

  // Botón del perfil.
  const clasePanel =
    "flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl " +
    "text-sm font-bold text-white bg-emerald-900 " +
    "hover:bg-emerald-950 transition-all duration-300 no-underline " +
    "shadow-sm hover:shadow-md";

  const informacionUsuario = (
    <div className="flex flex-col border-l border-emerald-900/20 pl-3">
      <span className="text-sm font-bold leading-tight text-black">
        Hola, {primerNombre}
      </span>

      <span className="mt-1 text-[10px] font-bold tracking-wider text-black">
        {rolMostrar}
      </span>
    </div>
  );

  return (
    <header className="fixed left-0 top-0 z-50 w-full border-b border-[#B58D35] bg-gradient-to-r from-[#C9A044] via-[#DDBD70] to-[#C9A044] shadow-md">

      <nav className="mx-auto flex min-h-[84px] max-w-7xl items-center justify-between px-4 sm:px-6">

        {/* LOGO AZYRA COLOMBIA */}
        <NavLink
          to="/"
          onClick={cerrarMenu}
          className="flex shrink-0 items-center rounded-xl bg-white/80 px-3 py-1.5 no-underline transition-all duration-300 hover:bg-white"
        >
          <img
            src={logoAzyra}
            alt="Azyra Colombia"
            className="h-12 w-32 object-contain sm:h-14 sm:w-40"
          />
        </NavLink>

        {/* MENÚ DE ESCRITORIO */}
        <div className="hidden items-center gap-2 md:flex lg:gap-3">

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
                  Mi perfil
                </NavLink>
              )}
            </>
          ) : (
            <NavLink to="/login" className={claseLogin}>
              Iniciar sesión
            </NavLink>
          )}
        </div>

        {/* BOTÓN DEL MENÚ MÓVIL */}
        <button
          type="button"
          onClick={() => setMenuAbierto(!menuAbierto)}
          aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuAbierto}
          className="rounded-xl border border-emerald-900/20 bg-white/50 p-2.5 text-2xl text-black transition hover:bg-white md:hidden"
        >
          {menuAbierto ? <FaXmark /> : <FaBars />}
        </button>
      </nav>

      {/* MENÚ MÓVIL */}
      {menuAbierto && (
        <div className="border-t border-[#C9AE69] bg-[#F1E5C4] px-5 py-5 shadow-lg md:hidden">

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
                <div className="mt-2">
                  {informacionUsuario}
                </div>

                {rutaPanel && (
                  <NavLink
                    to={rutaPanel}
                    onClick={cerrarMenu}
                    className={clasePanel}
                  >
                    <FaGaugeHigh />
                    Mi perfil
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
