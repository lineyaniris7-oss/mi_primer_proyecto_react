
import { useState } from "react";

function EmpleadoFormulario({
  onGuardar,
  onCerrar,
  guardando,
  error,
}) {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");

  const manejarEnvio = (e) => {
    e.preventDefault();

    onGuardar({
      correo: correo.trim(),
      contrasena,
    });
  };

  const campoClase =
    "w-full rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm text-emerald-950 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

  const etiquetaClase =
    "mb-2 block text-sm font-semibold text-emerald-950";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-4 backdrop-blur-sm">
      <form
        onSubmit={manejarEnvio}
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-2xl"
      >
        {/* Encabezado */}
        <div className="relative overflow-hidden bg-emerald-950 px-6 py-6">
          <div className="absolute -right-8 -top-12 h-36 w-36 rounded-full bg-emerald-800/40" />

          <div className="relative flex items-start justify-between">
            <div>
              <span className="mb-3 inline-flex rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300">
                Gestión de usuarios
              </span>

              <h2 className="text-xl font-bold text-white">
                Registrar empleado
              </h2>

              <p className="mt-1 text-sm text-emerald-100">
                Ingresa los datos para crear una cuenta de empleado.
              </p>
            </div>

            <button
              type="button"
              onClick={onCerrar}
              disabled={guardando}
              aria-label="Cerrar formulario"
              className="rounded-xl bg-white/10 px-3 py-1 text-2xl leading-none text-white transition hover:bg-white/20 disabled:opacity-50"
            >
              ×
            </button>
          </div>

          <div className="relative mt-5 h-1 w-16 rounded-full bg-amber-400" />
        </div>

        {/* Formulario */}
        <div className="space-y-5 p-6">
          <div>
            <label className={etiquetaClase}>
              Correo electrónico
            </label>

            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              maxLength={60}
              required
              placeholder="empleado@correo.com"
              className={campoClase}
            />

            <p className="mt-2 text-xs text-gray-400">
              Utiliza un correo electrónico válido.
            </p>
          </div>

          <div>
            <label className={etiquetaClase}>
              Contraseña
            </label>

            <input
              type="password"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              minLength={10}
              maxLength={64}
              required
              placeholder="Mínimo 10 caracteres"
              className={campoClase}
            />

            <p className="mt-2 text-xs text-gray-400">
              La contraseña debe tener entre 10 y 64 caracteres.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4">
              <span className="text-red-600">!</span>
              <p className="text-sm text-red-700">
                {error}
              </p>
            </div>
          )}
        </div>

        {/* Botones */}
        <div className="flex flex-col-reverse gap-3 border-t border-emerald-100 bg-emerald-50/40 px-6 py-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCerrar}
            disabled={guardando}
            className="rounded-xl border border-emerald-200 bg-white px-5 py-2.5 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50 disabled:opacity-50"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={guardando}
            className="rounded-xl bg-emerald-950 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {guardando ? "Registrando..." : "Registrar empleado"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EmpleadoFormulario;
