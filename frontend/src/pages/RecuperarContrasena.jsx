import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import {
  FaMountainSun,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowLeft,
  FaCircleCheck,
  FaRegCircle,
} from "react-icons/fa6";

import InputField from "../components/InputField";

import {
  solicitarRecuperacionAPI,
  restablecerContrasenaAPI,
} from "../services/authService";

import {
  validarPassword,
  validarConfirmacion,
  reglasPassword,
} from "../utils/validaciones";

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

  // VALIDACIONES DINÁMICAS DE CONTRASEÑA
  const requisitos = [
    ...reglasPassword(nuevaContrasena, "", ""),
    {
      texto: "Las contraseñas coinciden",
      cumple:
        confirmarContrasena !== "" &&
        nuevaContrasena === confirmarContrasena,
    },
  ];

  const contrasenaValida =
    validarPassword(nuevaContrasena, "", "") === "";

  const confirmacionValida =
    validarConfirmacion(
      nuevaContrasena,
      confirmarContrasena
    ) === "";

  // SOLICITAR RECUPERACIÓN
  const manejarSolicitud = async (e) => {
    e.preventDefault();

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

      await solicitarRecuperacionAPI(correo.trim());

      setMensaje({
        tipo: "ok",
        texto:
          "Si el correo está registrado, recibirás instrucciones para recuperar tu contraseña.",
      });
    } catch (error) {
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

    setMensaje(null);

    if (!nuevaContrasena || !confirmarContrasena) {
      setMensaje({
        tipo: "error",
        texto: "Completa todos los campos.",
      });
      return;
    }

    if (!contrasenaValida) {
      setMensaje({
        tipo: "error",
        texto: "La contraseña no cumple todos los requisitos.",
      });
      return;
    }

    if (!confirmacionValida) {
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
    <main className="relative flex min-h-[70vh] items-center justify-center overflow-hidden bg-[#DCE9DF] px-4 py-8">

      {/* DECORACIÓN DE FONDO */}
      <div className="absolute -top-24 -right-20 h-72 w-72 rounded-full bg-emerald-800/10 blur-3xl" />
      <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />

      {/* TARJETA PRINCIPAL: compacta */}
      <div className="relative w-full max-w-[500px] overflow-hidden rounded-3xl border border-emerald-900/5 bg-white shadow-[0_20px_60px_rgba(6,78,59,0.16)]">

        {/* ENCABEZADO COMPACTO: ícono a la izquierda, texto a la derecha */}
        <div className="relative overflow-hidden bg-emerald-950 px-6 py-5 sm:px-8">

          <div className="absolute -top-16 -right-10 h-40 w-40 rounded-full border border-white/5 bg-white/[0.03]" />
          <div className="absolute -bottom-20 -left-10 h-40 w-40 rounded-full border border-white/5 bg-white/[0.03]" />

          <div className="relative flex items-center gap-4">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-white/10 shadow-lg shadow-black/10">
              <FaMountainSun className="text-2xl text-amber-400" />
            </div>

            <div>
              <h1 className="!m-0 text-2xl font-bold leading-tight tracking-tight text-white">
                {token
                  ? "Nueva contraseña"
                  : "Recuperar contraseña"}
              </h1>

              <p className="!mb-0 !mt-1 text-sm leading-snug text-emerald-100">
                {token
                  ? "Ingresa y confirma tu nueva contraseña."
                  : "Ingresa el correo de tu cuenta y te ayudaremos a recuperar el acceso."}
              </p>
            </div>

          </div>

          <div className="absolute inset-x-0 bottom-0 h-1 bg-amber-400" />
        </div>

        {/* CONTENIDO */}
        <div className="px-6 py-5 sm:px-8 sm:py-6">

          {/* FORMULARIO DE SOLICITUD */}
          {!token ? (

            <form
              onSubmit={manejarSolicitud}
              className="flex flex-col gap-3"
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
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 py-2.5 text-base font-bold text-white shadow-md shadow-emerald-900/10 transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-950 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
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
              noValidate
              className="flex flex-col gap-3"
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
                  className="text-gray-500 transition hover:text-emerald-800"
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
                  className="text-gray-500 transition hover:text-emerald-800"
                  aria-label="Mostrar u ocultar confirmación"
                >
                  {mostrarConfirmacion ? <FaEyeSlash /> : <FaEye />}
                </button>

              </InputField>

              {/* LISTA DINÁMICA DE VALIDACIONES: en dos columnas para ahorrar alto */}
              <ul className="!m-0 grid list-none gap-x-4 gap-y-1.5 rounded-xl bg-slate-50 !p-3 text-sm sm:grid-cols-2">

                {requisitos.map((requisito) => (
                  <li
                    key={requisito.texto}
                    className={`flex items-center gap-2 transition-colors ${
                      requisito.cumple
                        ? "text-emerald-700"
                        : "text-gray-500"
                    }`}
                  >
                    {requisito.cumple ? (
                      <FaCircleCheck className="shrink-0" />
                    ) : (
                      <FaRegCircle className="shrink-0" />
                    )}

                    {requisito.texto}
                  </li>
                ))}

              </ul>

              <button
                type="submit"
                disabled={cargando}
                className="w-full rounded-xl bg-emerald-800 py-2.5 text-base font-bold text-white shadow-md shadow-emerald-900/10 transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-950 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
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
              className={`mt-4 rounded-xl border p-2.5 text-sm break-words ${
                mensaje.tipo === "error"
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
              }`}
            >
              {mensaje.texto}
            </div>

          )}

          {/* VOLVER AL LOGIN */}
          <div className="mt-5 border-t border-emerald-100 pt-4 text-center">

            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm font-semibold !text-emerald-800 !no-underline transition hover:!text-amber-600"
            >
              <FaArrowLeft />
              Volver al inicio de sesión
            </Link>

          </div>

        </div>
      </div>
    </main>
  );
};

export default RecuperarContrasena;