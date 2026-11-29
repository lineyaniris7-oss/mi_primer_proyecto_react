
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form
        onSubmit={manejarEnvio}
        className="w-full max-w-lg space-y-5 rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800">
            Registrar empleado
          </h2>

          <button
            type="button"
            onClick={onCerrar}
            className="text-2xl text-gray-500 hover:text-gray-800"
          >
            ×
          </button>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Correo electrónico
          </label>

          <input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            maxLength={60}
            required
            placeholder="empleado@correo.com"
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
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
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600"
          />
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onCerrar}
            disabled={guardando}
            className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={guardando}
            className="rounded-lg bg-emerald-700 px-5 py-2 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {guardando ? "Registrando..." : "Registrar empleado"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EmpleadoFormulario;
