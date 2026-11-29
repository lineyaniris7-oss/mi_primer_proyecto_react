
import { useEffect, useState } from "react";
import {
  FaXmark,
  FaUserPlus,
  FaUser,
  FaIdCard,
  FaHouse,
  FaPhone,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaCircleCheck,
  FaRegCircle,
} from "react-icons/fa6";

import InputField from "./InputField";
import { useForm } from "../hooks/useForm";
import {
  validarNombre,
  validarDocumento,
  validarDireccion,
  validarTelefono,
  validarCorreo,
  validarPassword,
  validarConfirmacion,
  reglasPassword,
  soloDigitos,
  soloLetras,
} from "../utils/validaciones";

import { registrarUsuarioAPI } from "../services/authService";

const tiposDocumento = [
  { valor: "CC", texto: "Cédula de ciudadanía" },
  { valor: "TI", texto: "Tarjeta de identidad" },
  { valor: "CE", texto: "Cédula de extranjería" },
];

const valoresIniciales = {
  nombre: "",
  apellido: "",
  tipoDocumento: "",
  numeroDocumento: "",
  direccion: "",
  telefono: "",
  correo: "",
  contrasena: "",
  confirmacion: "",
  aceptaDatos: false,
};

const filtros = {
  nombre: soloLetras,
  apellido: soloLetras,
  numeroDocumento: soloDigitos,
  telefono: soloDigitos,
};

const validar = (v) => ({
  nombre: validarNombre(v.nombre, "El nombre"),
  apellido: validarNombre(v.apellido, "El apellido"),
  tipoDocumento: v.tipoDocumento
    ? ""
    : "Selecciona un tipo de documento.",
  numeroDocumento: validarDocumento(v.numeroDocumento),
  direccion: validarDireccion(v.direccion),
  telefono: validarTelefono(v.telefono),
  correo: validarCorreo(v.correo),
  contrasena: validarPassword(
    v.contrasena,
    v.nombre,
    v.apellido
  ),
  confirmacion: validarConfirmacion(
    v.contrasena,
    v.confirmacion
  ),
  aceptaDatos: v.aceptaDatos
    ? ""
    : "Debes aceptar el tratamiento de datos personales.",
});

const RegisterModal = ({ cerrar, alRegistrar }) => {
  const {
    valores,
    errores,
    tocados,
    manejarCambio,
    manejarBlur,
    tocarTodos,
    esValido,
  } = useForm(valoresIniciales, validar, filtros);

  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorAPI, setErrorAPI] = useState("");

  useEffect(() => {
    const alPresionar = (e) => {
      if (e.key === "Escape" && !enviando) cerrar();
    };

    document.addEventListener("keydown", alPresionar);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", alPresionar);
      document.body.style.overflow = "";
    };
  }, [cerrar, enviando]);

  const requisitos = [
    ...reglasPassword(
      valores.contrasena,
      valores.nombre,
      valores.apellido
    ),
    {
      texto: "Las contraseñas coinciden",
      cumple:
        valores.confirmacion !== "" &&
        valores.contrasena === valores.confirmacion,
    },
  ];

  const manejarEnvio = async (e) => {
    e.preventDefault();
    tocarTodos();
    setErrorAPI("");

    if (!esValido) return;

    const datosRegistro = {
      nombre: valores.nombre.trim(),
      apellido: valores.apellido.trim(),
      tipo_documento: valores.tipoDocumento,
      numero_documento: valores.numeroDocumento,
      direccion: valores.direccion.trim(),
      telefono: valores.telefono,
      correo: valores.correo.trim().toLowerCase(),
      contrasena: valores.contrasena,
      confirmacion: valores.confirmacion,
      acepta_datos: valores.aceptaDatos,
    };

    try {
      setEnviando(true);

      await registrarUsuarioAPI(datosRegistro);

      alRegistrar();
    } catch (error) {
      setErrorAPI(
        error.message || "No fue posible crear la cuenta."
      );
    } finally {
      setEnviando(false);
    }
  };

  const campo = (nombre) => ({
    id: nombre,
    name: nombre,
    value: valores[nombre],
    onChange: manejarCambio,
    onBlur: manejarBlur,
    error: errores[nombre],
    tocado: tocados[nombre],
  });

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-[1rem]"
      onClick={() => !enviando && cerrar()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-registro"
    >
      <div
        className="relative bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={cerrar}
          disabled={enviando}
          aria-label="Cerrar ventana"
          className="absolute top-[1rem] right-[1rem] z-10 bg-gray-100 hover:bg-red-100 text-gray-700 hover:text-red-600 rounded-full w-[2.5rem] h-[2.5rem] flex items-center justify-center transition disabled:opacity-50"
        >
          <FaXmark />
        </button>

        <div className="text-center pt-[2rem] px-[1.5rem]">
          <FaUserPlus className="text-4xl text-emerald-700 mx-auto mb-[0.5rem]" />

          <h2
            id="titulo-registro"
            className="text-2xl font-bold text-emerald-900 !m-0"
          >
            Crear una cuenta
          </h2>
        </div>

        <form
          onSubmit={manejarEnvio}
          noValidate
          className="p-[1.5rem] sm:p-[2rem] flex flex-col gap-[1.25rem]"
        >
          <div className="grid gap-[1.25rem] sm:grid-cols-2">
            <InputField
              {...campo("nombre")}
              label="Nombre"
              icono={FaUser}
              placeholder="Tus nombres"
              maxLength={40}
            />

            <InputField
              {...campo("apellido")}
              label="Apellido"
              icono={FaUser}
              placeholder="Tus apellidos"
              maxLength={40}
            />

            <InputField
              {...campo("tipoDocumento")}
              label="Tipo de documento"
              icono={FaIdCard}
              opciones={tiposDocumento}
            />

            <InputField
              {...campo("numeroDocumento")}
              label="Número de documento"
              icono={FaIdCard}
              inputMode="numeric"
              placeholder="Solo números"
              maxLength={12}
            />

            <InputField
              {...campo("direccion")}
              label="Dirección"
              icono={FaHouse}
              placeholder="Calle 10 # 20-30"
              maxLength={80}
            />

            <InputField
              {...campo("telefono")}
              label="Teléfono"
              icono={FaPhone}
              inputMode="numeric"
              placeholder="3001234567"
              maxLength={10}
            />
          </div>

          <InputField
            {...campo("correo")}
            label="Correo electrónico"
            icono={FaEnvelope}
            type="email"
            placeholder="ejemplo@correo.com"
            maxLength={60}
          />

          <div className="grid gap-[1.25rem] sm:grid-cols-2">
            <InputField
              {...campo("contrasena")}
              label="Contraseña"
              icono={FaLock}
              type={mostrarContrasena ? "text" : "password"}
              placeholder="Crea una contraseña segura"
              maxLength={64}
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
              {...campo("confirmacion")}
              label="Confirmar contraseña"
              icono={FaLock}
              type={mostrarContrasena ? "text" : "password"}
              placeholder="Repite la contraseña"
              maxLength={64}
            />
          </div>

          <ul className="list-none !p-[1rem] !m-0 bg-slate-50 rounded-xl grid gap-[0.5rem] sm:grid-cols-2 text-sm">
            {requisitos.map((r) => (
              <li
                key={r.texto}
                className={`flex items-center gap-[0.5rem] ${
                  r.cumple
                    ? "text-emerald-700"
                    : "text-gray-500"
                }`}
              >
                {r.cumple ? <FaCircleCheck /> : <FaRegCircle />}
                {r.texto}
              </li>
            ))}
          </ul>

          <div>
            <label className="flex items-start gap-[0.5rem] text-sm text-gray-600">
              <input
                type="checkbox"
                name="aceptaDatos"
                checked={valores.aceptaDatos}
                onChange={manejarCambio}
                onBlur={manejarBlur}
                className="accent-emerald-700 mt-[0.2rem]"
              />
              Acepto la política de tratamiento de datos personales.
            </label>

            {tocados.aceptaDatos && errores.aceptaDatos && (
              <p className="text-red-600 text-xs !mt-[0.25rem] !mb-0">
                {errores.aceptaDatos}
              </p>
            )}
          </div>

          {errorAPI && (
            <div
              role="alert"
              className="rounded-lg bg-red-100 p-3 text-sm text-red-700"
            >
              {errorAPI}
            </div>
          )}

          <div className="grid gap-[0.75rem] sm:grid-cols-2">
            <button
              type="button"
              onClick={cerrar}
              disabled={enviando}
              className="border border-gray-300 text-gray-700 font-semibold py-[0.75rem] rounded-xl hover:bg-gray-100 transition"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={enviando}
              className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 !text-white font-bold py-[0.75rem] rounded-xl transition"
            >
              {enviando ? "Creando cuenta..." : "Crear cuenta"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterModal;
