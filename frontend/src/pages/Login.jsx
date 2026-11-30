
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  FaMountainSun,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa6";

import RegisterModal from "../components/RegisterModal";
import InputField from "../components/InputField";
import { useForm } from "../hooks/useForm";

import {
  validarCorreo,
  validarPassword,
} from "../utils/validaciones";

import { iniciarSesionAPI } from "../services/authService";
import { crearReservaAPI } from "../services/reservaService";
import { crearReservaEventoAPI } from "../services/reservaEventoService";

const validar = (v) => ({
  correo: validarCorreo(v.correo),
  contrasena: validarPassword(v.contrasena),
});

// Obtener el mensaje real de los errores del backend.
const obtenerMensajeError = (error) => {
  console.error("ERROR COMPLETO:", error);
  console.error("RESPUESTA DEL BACKEND:", error.response?.data);
  console.error("DETALLE:", error.response?.data?.detail);

  const detalle = error.response?.data?.detail;

  if (typeof detalle === "string") {
    return detalle;
  }

  if (Array.isArray(detalle)) {
    return detalle
      .map((item) => {
        if (typeof item === "object" && item !== null) {
          return item.msg || JSON.stringify(item);
        }

        return String(item);
      })
      .join(", ");
  }

  if (detalle && typeof detalle === "object") {
    return JSON.stringify(detalle);
  }

  if (error.response?.data) {
    return JSON.stringify(error.response.data);
  }

  return error.message || "No fue posible completar la operación.";
};

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const correoGuardado =
    localStorage.getItem("correoRecordado") ?? "";

  const {
    valores,
    errores,
    tocados,
    manejarCambio,
    manejarBlur,
    tocarTodos,
    esValido,
  } = useForm(
    {
      correo: correoGuardado,
      contrasena: "",
      recordarme: correoGuardado !== "",
    },
    validar
  );

  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [mensaje, setMensaje] = useState(null);

  const [modalAbierto, setModalAbierto] = useState(
    location.state?.abrirRegistro === true
  );

  const [cargando, setCargando] = useState(false);

  // Abrir registro cuando se llega desde una reserva.
  useEffect(() => {
    if (location.state?.abrirRegistro) {
      setModalAbierto(true);

      navigate(location.pathname, {
        replace: true,
        state: {},
      });
    }
  }, [location.state, location.pathname, navigate]);

  // Recuperar las reservas que se hicieron antes de iniciar sesión.
  const recuperarReservasPendientes = async () => {
    const pendientes = [
      {
        clave: "reservaPendiente",
        tipo: "servicio",
        crear: crearReservaAPI,
      },
      {
        clave: "reservaEventoPendiente",
        tipo: "evento",
        crear: crearReservaEventoAPI,
      },
    ];

    let reservasCreadas = 0;
    const erroresReserva = [];

    for (const pendiente of pendientes) {
      const reservaGuardada = sessionStorage.getItem(
        pendiente.clave
      );

      if (!reservaGuardada) continue;

      try {
        const datosPendientes = JSON.parse(reservaGuardada);

        const {
          cantidad_personas,
          ...otrosDatos
        } = datosPendientes;

        const datosReserva = {
          ...otrosDatos,
          personas:
            datosPendientes.personas ?? cantidad_personas,
        };

        await pendiente.crear(datosReserva);

        sessionStorage.removeItem(pendiente.clave);

        reservasCreadas++;
      } catch (errorReserva) {
        console.error(
          `ERROR AL CREAR RESERVA DE ${pendiente.tipo.toUpperCase()}:`,
          errorReserva
        );

        erroresReserva.push(
          `La reserva de ${pendiente.tipo} no se pudo crear: ${obtenerMensajeError(
            errorReserva
          )}`
        );
      }
    }

    return { reservasCreadas, erroresReserva };
  };

  // Iniciar sesión.
  const manejarEnvio = async (e) => {
    e.preventDefault();

    tocarTodos();
    setMensaje(null);

    if (!esValido) {
      setMensaje({
        tipo: "error",
        texto: "Revisa los campos marcados en rojo.",
      });
      return;
    }

    try {
      setCargando(true);

      const datos = await iniciarSesionAPI(
        valores.correo,
        valores.contrasena,
        valores.recordarme
      );

      if (valores.recordarme) {
        localStorage.setItem(
          "correoRecordado",
          valores.correo
        );
      } else {
        localStorage.removeItem("correoRecordado");
      }

      // Recuperar las reservas pendientes del cliente.
      if (datos.usuario.rol === "Cliente") {
        const resultado = await recuperarReservasPendientes();

        if (resultado.erroresReserva.length > 0) {
          setMensaje({
            tipo: "error",
            texto: resultado.erroresReserva.join(" "),
          });
          return;
        }

        if (resultado.reservasCreadas > 0) {
          const cantidad = resultado.reservasCreadas;

          navigate("/cliente", {
            replace: true,
            state: {
              abrirMisReservas: true,
              mensaje:
                cantidad === 1
                  ? "¡Tu reserva se creó correctamente!"
                  : "¡Tus reservas se crearon correctamente!",
            },
          });

          return;
        }
      }

      // Redirección según el rol.
      switch (datos.usuario.rol) {
        case "Administrador":
          navigate("/admin", { replace: true });
          break;

        case "Empleado":
          navigate("/empleado", { replace: true });
          break;

        case "Cliente":
          navigate("/cliente", { replace: true });
          break;

        default:
          setMensaje({
            tipo: "error",
            texto: "El usuario tiene un rol no reconocido.",
          });
      }
    } catch (error) {
      console.error("ERROR AL INICIAR SESIÓN:", error);

      setMensaje({
        tipo: "error",
        texto: obtenerMensajeError(error),
      });
    } finally {
      setCargando(false);
    }
  };

  // Registro completado.
  const alRegistrar = () => {
    setModalAbierto(false);

    setMensaje({
      tipo: "ok",
      texto: "¡Cuenta creada! Ahora inicia sesión para completar tu reserva.",
    });
  };

  return (
    <>
      <main className="relative min-h-[75vh] flex items-center justify-center overflow-hidden bg-[#DCE9DF] px-5 py-14">

        {/* Decoración de fondo */}
        <div className="absolute -top-24 -right-20 h-72 w-72 rounded-full bg-emerald-800/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-xl">

          {/* Encabezado */}
          <div className="relative overflow-hidden bg-emerald-950 px-8 py-9 text-center">

            <div className="absolute -top-12 -right-10 h-36 w-36 rounded-full bg-white/5" />
            <div className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-white/5" />

            <div className="relative">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/40 bg-white/10">
                <FaMountainSun className="text-3xl text-amber-400" />
              </div>

              <h1 className="!m-0 text-3xl font-bold text-white">
                Bienvenido
              </h1>

              <div className="mx-auto mt-3 h-1 w-16 rounded-full bg-amber-400" />

              <p className="!mb-0 !mt-3 text-sm text-emerald-100">
                Inicia sesión para continuar.
              </p>
            </div>
          </div>

          {/* Formulario */}
          <div className="p-7 sm:p-9">

            <form
              onSubmit={manejarEnvio}
              noValidate
              className="flex flex-col gap-5"
            >
              <InputField
                id="correo"
                name="correo"
                label="Correo electrónico"
                icono={FaEnvelope}
                type="email"
                placeholder="ejemplo@correo.com"
                maxLength={60}
                value={valores.correo}
                onChange={manejarCambio}
                onBlur={manejarBlur}
                error={errores.correo}
                tocado={tocados.correo}
              />

              <InputField
                id="contrasena"
                name="contrasena"
                label="Contraseña"
                icono={FaLock}
                type={mostrarContrasena ? "text" : "password"}
                placeholder="Ingresa tu contraseña"
                maxLength={64}
                value={valores.contrasena}
                onChange={manejarCambio}
                onBlur={manejarBlur}
                error={errores.contrasena}
                tocado={tocados.contrasena}
              >
                <button
                  type="button"
                  onClick={() =>
                    setMostrarContrasena(!mostrarContrasena)
                  }
                  className="text-gray-500 transition hover:text-emerald-800"
                  aria-label="Mostrar u ocultar contraseña"
                >
                  {mostrarContrasena ? <FaEyeSlash /> : <FaEye />}
                </button>
              </InputField>

              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">

                <label className="flex items-center gap-2 text-gray-600">
                  <input
                    type="checkbox"
                    name="recordarme"
                    checked={valores.recordarme}
                    onChange={manejarCambio}
                    className="h-4 w-4 accent-emerald-800"
                  />

                  Recordarme
                </label>

                <Link
                  to="/recuperar-contrasena"
                  className="!text-emerald-800 font-semibold !no-underline transition hover:!text-amber-600"
                >
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>

              {mensaje && (
                <div
                  role="alert"
                  className={`rounded-xl border p-3 text-sm break-words ${
                    mensaje.tipo === "error"
                      ? "border-red-200 bg-red-50 text-red-700"
                      : "border-emerald-200 bg-emerald-50 text-emerald-800"
                  }`}
                >
                  {mensaje.texto}
                </div>
              )}

              <button
                type="submit"
                disabled={cargando}
                className="w-full rounded-xl bg-emerald-800 py-3 font-bold text-white shadow-sm transition hover:bg-emerald-950 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cargando
                  ? "Iniciando sesión..."
                  : "Iniciar sesión"}
              </button>
            </form>

            {/* Registro */}
            <div className="mt-7 border-t border-emerald-100 pt-6 text-center">

              <p className="!mb-4 text-gray-600">
                ¿Todavía no tienes una cuenta?
              </p>

              <button
                type="button"
                onClick={() => setModalAbierto(true)}
                className="w-full rounded-xl border-2 border-emerald-800 py-3 font-bold text-emerald-800 transition hover:bg-emerald-800 hover:text-white"
              >
                Crear cuenta
              </button>

              <Link
                to="/"
                className="mt-5 block text-sm !text-gray-500 !no-underline transition hover:!text-emerald-800"
              >
                Volver al inicio
              </Link>
            </div>

          </div>
        </div>
      </main>

      {modalAbierto && (
        <RegisterModal
          cerrar={() => setModalAbierto(false)}
          alRegistrar={alRegistrar}
        />
      )}
    </>
  );
};

export default Login;
