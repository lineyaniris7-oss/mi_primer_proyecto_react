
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

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Gestión de empleados
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Registra, consulta y administra los empleados.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError("");
            setModalAbierto(true);
          }}
          className="rounded-lg bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800"
        >
          + Registrar empleado
        </button>
      </div>

      {mensaje && (
        <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {mensaje}
        </p>
      )}

      {error && !modalAbierto && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <EmpleadosTabla
        empleados={empleados}
        cargando={cargando}
        onDesactivar={desactivarEmpleado}
      />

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
