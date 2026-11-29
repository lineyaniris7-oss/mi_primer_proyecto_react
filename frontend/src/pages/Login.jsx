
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

        // Adaptar el campo de cantidad de personas si es necesario.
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

        // Eliminar únicamente después de confirmar la creación.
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
      <main className="min-h-[75vh] flex items-center justify-center bg-gradient-to-br from-emerald-50 to-white px-[1.25rem] py-[3rem]">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-[2rem] sm:p-[2.5rem]">

          <div className="text-center mb-[2rem]">
            <FaMountainSun className="text-5xl text-emerald-700 mx-auto mb-[0.75rem]" />

            <h1 className="text-3xl font-bold text-emerald-900 !m-0">
              Bienvenido
            </h1>

            <p className="text-gray-500 !mt-[0.5rem] !mb-0">
              Inicia sesión para continuar.
            </p>
          </div>

          <form
            onSubmit={manejarEnvio}
            noValidate
            className="flex flex-col gap-[1.25rem]"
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
                className="text-gray-500 hover:text-emerald-700"
                aria-label="Mostrar u ocultar contraseña"
              >
                {mostrarContrasena ? <FaEyeSlash /> : <FaEye />}
              </button>
            </InputField>

            <div className="flex items-center justify-between gap-[0.75rem] text-sm">
              <label className="flex items-center gap-[0.5rem] text-gray-600">
                <input
                  type="checkbox"
                  name="recordarme"
                  checked={valores.recordarme}
                  onChange={manejarCambio}
                  className="accent-emerald-700"
                />

                Recordarme
              </label>

              <Link
                to="/recuperar-contrasena"
                className="!text-emerald-700 font-semibold hover:!text-emerald-900 !no-underline"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            {mensaje && (
              <div
                role="alert"
                className={`p-[0.75rem] rounded-lg text-sm break-words ${
                  mensaje.tipo === "error"
                    ? "bg-red-100 text-red-700"
                    : "bg-emerald-50 text-emerald-800"
                }`}
              >
                {mensaje.texto}
              </div>
            )}

            <button
              type="submit"
              disabled={cargando}
              className="w-full bg-emerald-700 hover:bg-emerald-800 !text-white font-bold py-[0.75rem] rounded-xl transition disabled:opacity-60"
            >
              {cargando
                ? "Iniciando sesión..."
                : "Iniciar sesión"}
            </button>
          </form>

          <div className="text-center mt-[1.75rem] border-t border-gray-100 pt-[1.5rem]">
            <p className="text-gray-600 !mb-[0.75rem]">
              ¿Todavía no tienes una cuenta?
            </p>

            <button
              type="button"
              onClick={() => setModalAbierto(true)}
              className="w-full border-2 border-emerald-700 text-emerald-700 hover:bg-emerald-700 hover:!text-white font-bold py-[0.75rem] rounded-xl transition"
            >
              Crear cuenta
            </button>

            <Link
              to="/"
              className="block text-sm !text-gray-500 hover:!text-emerald-700 mt-[1.25rem] !no-underline"
            >
              Volver al inicio
            </Link>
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
