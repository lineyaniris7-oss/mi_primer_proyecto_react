
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import {
  FaMountainSun,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowLeft,
} from "react-icons/fa6";

import InputField from "../components/InputField";

import {
  solicitarRecuperacionAPI,
  restablecerContrasenaAPI,
} from "../services/authService";


const RecuperarContrasena = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [correo, setCorreo] = useState("");
  const [nuevaContrasena, setNuevaContrasena] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");

  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  const [mensaje, setMensaje] = useState(null);
  const [cargando, setCargando] = useState(false);


  // SOLICITAR RECUPERACIÓN
  const manejarSolicitud = async (e) => {
    e.preventDefault();

    console.log("1. EL FORMULARIO SÍ SE ESTÁ EJECUTANDO");
    console.log("2. CORREO INGRESADO:", correo);

    setMensaje(null);

    if (!correo.trim()) {
      setMensaje({
        tipo: "error",
        texto: "Ingresa tu correo electrónico.",
      });
      return;
    }

    try {
      setCargando(true);

      console.log("3. LLAMANDO AL SERVICIO DE RECUPERACIÓN");

      const respuesta = await solicitarRecuperacionAPI(
        correo.trim()
      );

      console.log("5. RESPUESTA RECIBIDA:", respuesta);

      setMensaje({
        tipo: "ok",
        texto:
          "Si el correo está registrado, recibirás instrucciones para recuperar tu contraseña.",
      });

    } catch (error) {
      console.error("ERROR AL SOLICITAR RECUPERACIÓN:", error);

      setMensaje({
        tipo: "error",
        texto:
          error.message ||
          "No fue posible procesar la solicitud.",
      });

    } finally {
      setCargando(false);
    }
  };


  // RESTABLECER CONTRASEÑA
  const manejarRestablecimiento = async (e) => {
    e.preventDefault();

    console.log("FORMULARIO DE NUEVA CONTRASEÑA EJECUTADO");

    setMensaje(null);

    if (!nuevaContrasena || !confirmarContrasena) {
      setMensaje({
        tipo: "error",
        texto: "Completa todos los campos.",
      });
      return;
    }

    if (nuevaContrasena !== confirmarContrasena) {
      setMensaje({
        tipo: "error",
        texto: "Las contraseñas no coinciden.",
      });
      return;
    }

    try {
      setCargando(true);

      const respuesta = await restablecerContrasenaAPI(
        token,
        nuevaContrasena
      );

      console.log("RESPUESTA AL RESTABLECER:", respuesta);

      setMensaje({
        tipo: "ok",
        texto:
          "¡Tu contraseña fue restablecida correctamente! Ya puedes iniciar sesión.",
      });

    } catch (error) {
      console.error("ERROR AL RESTABLECER CONTRASEÑA:", error);

      setMensaje({
        tipo: "error",
        texto:
          error.message ||
          "No fue posible restablecer la contraseña.",
      });

    } finally {
      setCargando(false);
    }
  };


  return (
    <main className="min-h-[75vh] flex items-center justify-center bg-gradient-to-br from-emerald-50 to-white px-[1.25rem] py-[3rem]">

      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-[2rem] sm:p-[2.5rem]">

        {/* ENCABEZADO */}
        <div className="text-center mb-[2rem]">

          <FaMountainSun className="text-5xl text-emerald-700 mx-auto mb-[0.75rem]" />

          <h1 className="text-3xl font-bold text-emerald-900 !m-0">
            {token
              ? "Nueva contraseña"
              : "Recuperar contraseña"}
          </h1>

          <p className="text-gray-500 !mt-[0.5rem] !mb-0">
            {token
              ? "Ingresa y confirma tu nueva contraseña."
              : "Ingresa el correo asociado a tu cuenta y te ayudaremos a recuperar el acceso."}
          </p>

        </div>


        {/* FORMULARIO DE SOLICITUD */}
        {!token ? (

          <form
            onSubmit={manejarSolicitud}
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
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
            />

            <button
              type="submit"
              disabled={cargando}
              className="w-full flex items-center justify-center gap-[0.5rem] bg-emerald-700 hover:bg-emerald-800 !text-white font-bold py-[0.75rem] rounded-xl transition disabled:opacity-60"
            >
              <FaEnvelope />

              {cargando
                ? "Enviando..."
                : "Recuperar contraseña"}

            </button>

          </form>

        ) : (

          /* FORMULARIO DE NUEVA CONTRASEÑA */
          <form
            onSubmit={manejarRestablecimiento}
            className="flex flex-col gap-[1.25rem]"
          >

            <InputField
              id="nuevaContrasena"
              name="nuevaContrasena"
              label="Nueva contraseña"
              icono={FaLock}
              type={mostrarContrasena ? "text" : "password"}
              placeholder="Ingresa tu nueva contraseña"
              maxLength={64}
              value={nuevaContrasena}
              onChange={(e) =>
                setNuevaContrasena(e.target.value)
              }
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


            <InputField
              id="confirmarContrasena"
              name="confirmarContrasena"
              label="Confirmar contraseña"
              icono={FaLock}
              type={mostrarConfirmacion ? "text" : "password"}
              placeholder="Repite tu nueva contraseña"
              maxLength={64}
              value={confirmarContrasena}
              onChange={(e) =>
                setConfirmarContrasena(e.target.value)
              }
            >

              <button
                type="button"
                onClick={() =>
                  setMostrarConfirmacion(!mostrarConfirmacion)
                }
                className="text-gray-500 hover:text-emerald-700"
                aria-label="Mostrar u ocultar confirmación"
              >
                {mostrarConfirmacion ? <FaEyeSlash /> : <FaEye />}
              </button>

            </InputField>


            <p className="text-xs text-gray-500 !m-0">
              Mínimo 10 caracteres, con mayúscula, minúscula,
              número y carácter especial.
            </p>


            <button
              type="submit"
              disabled={cargando}
              className="w-full bg-emerald-700 hover:bg-emerald-800 !text-white font-bold py-[0.75rem] rounded-xl transition disabled:opacity-60"
            >
              {cargando
                ? "Restableciendo..."
                : "Cambiar contraseña"}
            </button>

          </form>

        )}


        {/* MENSAJES */}
        {mensaje && (

          <div
            role="alert"
            className={`mt-[1.25rem] p-[0.75rem] rounded-lg text-sm break-words ${
              mensaje.tipo === "error"
                ? "bg-red-100 text-red-700"
                : "bg-emerald-50 text-emerald-800"
            }`}
          >
            {mensaje.texto}
          </div>

        )}


        {/* VOLVER AL LOGIN */}
        <div className="text-center mt-[1.75rem] border-t border-gray-100 pt-[1.5rem]">

          <Link
            to="/login"
            className="inline-flex items-center gap-[0.5rem] text-sm !text-emerald-700 font-semibold hover:!text-emerald-900 !no-underline"
          >
            <FaArrowLeft />
            Volver al inicio de sesión
          </Link>

        </div>

      </div>

    </main>
  );
};

export default RecuperarContrasena;
