
import { useEffect, useState } from "react";

import {
  listarEmpleadosAPI,
  crearEmpleadoAPI,
  desactivarEmpleadoAPI,
} from "../../../services/empleadoService";

import EmpleadosTabla from "./EmpleadosTabla";
import EmpleadoFormulario from "./EmpleadoFormulario";

function EmpleadosAdmin() {
  const [empleados, setEmpleados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  // Consultar empleados
  const cargarEmpleados = async () => {
    try {
      setCargando(true);
      setError("");

      const datos = await listarEmpleadosAPI();
      setEmpleados(datos);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarEmpleados();
  }, []);

  // Registrar empleado
  const guardarEmpleado = async (datos) => {
    try {
      setGuardando(true);
      setError("");
      setMensaje("");

      await crearEmpleadoAPI(datos);

      setModalAbierto(false);
      setMensaje("Empleado registrado correctamente.");

      await cargarEmpleados();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  // Desactivar empleado
  const desactivarEmpleado = async (id) => {
    const confirmar = window.confirm(
      "¿Estás segura de que deseas desactivar este empleado?"
    );

    if (!confirmar) return;

    try {
      setError("");
      setMensaje("");

      await desactivarEmpleadoAPI(id);

      setMensaje("Empleado desactivado correctamente.");

      await cargarEmpleados();
    } catch (err) {
      setError(err.message);
    }
  };

  const totalEmpleados = empleados.length;

  const empleadosActivos = empleados.filter(
    (empleado) => empleado.activo
  ).length;

  const empleadosInactivos = totalEmpleados - empleadosActivos;

  return (
    <section className="space-y-6">

      {/* Encabezado */}
      <div className="relative overflow-hidden rounded-3xl bg-emerald-950 px-6 py-8 shadow-lg sm:px-8">
        <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full bg-emerald-800/30" />
        <div className="absolute -bottom-20 right-36 h-40 w-40 rounded-full bg-amber-400/10" />

        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div>
            <span className="mb-3 inline-flex rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300">
              Administración del sistema
            </span>

            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Gestión de empleados
            </h2>

            <p className="mt-2 max-w-xl text-sm text-emerald-100">
              Registra, consulta y administra los empleados de la plataforma.
            </p>

            <div className="mt-5 h-1 w-16 rounded-full bg-amber-400" />
          </div>

          <button
            type="button"
            onClick={() => {
              setError("");
              setMensaje("");
              setModalAbierto(true);
            }}
            className="rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-emerald-950 shadow-md transition hover:bg-amber-300"
          >
            + Registrar empleado
          </button>
        </div>
      </div>

      {/* Tarjetas de resumen */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#DCE9DF] text-emerald-800">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.126-1.277-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.126-1.277.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>

            <div>
              <p className="text-sm text-gray-500">Total empleados</p>
              <p className="text-2xl font-bold text-emerald-950">
                {totalEmpleados}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            <div>
              <p className="text-sm text-gray-500">Empleados activos</p>
              <p className="text-2xl font-bold text-emerald-800">
                {empleadosActivos}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>

            <div>
              <p className="text-sm text-gray-500">Empleados inactivos</p>
              <p className="text-2xl font-bold text-red-700">
                {empleadosInactivos}
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Mensajes */}
      {mensaje && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
            ✓
          </span>
          <p className="text-sm font-medium text-emerald-800">
            {mensaje}
          </p>
        </div>
      )}

      {error && !modalAbierto && (
        <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-red-100 text-sm font-bold text-red-700">
            !
          </span>
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Tabla */}
      <div className="overflow-hidden rounded-3xl border border-emerald-100 bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-5">
          <h3 className="text-lg font-bold text-emerald-950">
            Empleados registrados
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Consulta el listado y administra el estado de los empleados.
          </p>
        </div>

        <EmpleadosTabla
          empleados={empleados}
          cargando={cargando}
          onDesactivar={desactivarEmpleado}
        />
      </div>

      {/* Modal */}
      {modalAbierto && (
        <EmpleadoFormulario
          onGuardar={guardarEmpleado}
          onCerrar={() => {
            setModalAbierto(false);
            setError("");
          }}
          guardando={guardando}
          error={error}
        />
      )}

    </section>
  );
}

export default EmpleadosAdmin;
