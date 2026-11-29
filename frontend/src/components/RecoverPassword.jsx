import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaMountainSun,
  FaEnvelope,
  FaArrowLeft,
  FaPaperPlane,
} from "react-icons/fa6";

import InputField from "./InputField";
import { useForm } from "../hooks/useForm";
import { validarCorreo } from "../utils/validaciones";

const validar = (v) => ({ correo: validarCorreo(v.correo) });

const RecoverPassword = () => {
  const {
    valores,
    errores,
    tocados,
    manejarCambio,
    manejarBlur,
    tocarTodos,
    esValido,
  } = useForm({ correo: "" }, validar);

  const [mensaje, setMensaje] = useState(null);

  const manejarEnvio = (e) => {
    e.preventDefault();
    tocarTodos();

    if (!esValido) {
      setMensaje({ tipo: "error", texto: "Escribe un correo válido." });
      return;
    }

    // AQUÍ después se llama al endpoint de recuperación de FastAPI.
    setMensaje({
      tipo: "ok",
      texto:
        "Si el correo está registrado, te enviaremos las instrucciones para recuperar tu contraseña.",
    });
  };

  return (
    <section className="min-h-[75vh] flex items-center justify-center bg-gradient-to-br from-emerald-50 to-white px-[1.25rem] py-[3rem]">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-[2rem] sm:p-[2.5rem]">
        <div className="text-center mb-[2rem]">
          <FaMountainSun className="text-5xl text-emerald-700 mx-auto mb-[0.75rem]" />
          <h1 className="text-3xl font-bold text-emerald-900 !m-0">
            Recuperar contraseña
          </h1>
          <p className="text-gray-500 !mt-[0.5rem] !mb-0">
            Ingresa el correo asociado a tu cuenta y te ayudaremos a recuperar
            el acceso.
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
            onChange={(e) => {
              manejarCambio(e);
              setMensaje(null);
            }}
            onBlur={manejarBlur}
            error={errores.correo}
            tocado={tocados.correo}
          />

          {mensaje && (
            <div
              role="alert"
              className={`p-[0.75rem] rounded-lg text-sm ${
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
            className="w-full flex items-center justify-center gap-[0.5rem] bg-emerald-700 hover:bg-emerald-800 !text-white font-bold py-[0.75rem] rounded-xl transition"
          >
            <FaPaperPlane />
            Recuperar contraseña
          </button>
        </form>

        <div className="text-center mt-[1.75rem]">
          <Link
            to="/login"
            className="inline-flex items-center gap-[0.5rem] !text-emerald-700 font-semibold hover:!text-emerald-900 !no-underline"
          >
            <FaArrowLeft />
            Volver al inicio de sesión
          </Link>
        </div>
      </div>
    </section>
  );
};

export default RecoverPassword;