
import { useEffect, useState } from "react";
import {
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  obtenerSesion,
  obtenerUsuarioActualAPI,
} from "../services/authService";

const RUTAS_POR_ROL = {
  Administrador: "/admin",
  Empleado: "/empleado",
  Cliente: "/cliente",
};

const ProtectedRoute = ({ roles }) => {
  const [estado, setEstado] = useState("cargando");

  const location = useLocation();
  const navigate = useNavigate();

  const rolesPermitidos = roles?.join("|") || "";

  useEffect(() => {
    let activo = true;
    let primeraVerificacion = true;
    let verificando = false;

    const verificarAcceso = async () => {
      if (verificando || !activo) return;

      verificando = true;

      const sesion = obtenerSesion();

      if (!sesion?.access_token) {
        if (activo) setEstado("sin-sesion");

        verificando = false;
        primeraVerificacion = false;
        return;
      }

      try {
        const usuario = await obtenerUsuarioActualAPI();

        if (!activo) return;

        const permisos = rolesPermitidos
          ? rolesPermitidos.split("|")
          : [];

        // Detectar si el administrador cambió el rol.
        if (
          permisos.length > 0 &&
          !permisos.includes(usuario.rol)
        ) {
          const nuevaRuta = RUTAS_POR_ROL[usuario.rol] || "/";

          navigate(nuevaRuta, { replace: true });
          return;
        }

        setEstado("autorizado");
      } catch {
        if (!activo) return;

        if (!obtenerSesion()?.access_token) {
          setEstado("sin-sesion");
        } else if (primeraVerificacion) {
          setEstado("error");
        }
      } finally {
        verificando = false;
        primeraVerificacion = false;
      }
    };

    // Verificar inmediatamente al entrar al panel.
    verificarAcceso();

    // Comprobar periódicamente si el rol cambió.
    const intervalo = setInterval(verificarAcceso, 10000);

    return () => {
      activo = false;
      clearInterval(intervalo);
    };
  }, [location.pathname, rolesPermitidos, navigate]);

  if (estado === "cargando") {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-emerald-800 font-semibold">
          Verificando tu sesión...
        </p>
      </div>
    );
  }

  if (estado === "sin-sesion") {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  if (estado === "error") {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
        <h2 className="text-2xl font-bold text-red-700">
          No se pudo verificar tu sesión
        </h2>

        <p className="text-gray-600 mt-2">
          Comprueba que el servidor esté funcionando e intenta recargar la página.
        </p>
      </div>
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;
