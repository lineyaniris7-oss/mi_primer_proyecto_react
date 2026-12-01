
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  listarEmpleadosAPI,
  desactivarEmpleadoAPI,
} from "../../../services/empleadoService";

import { obtenerMisPermisosAPI } from "../../../services/authService";

import EmpleadosTabla from "./EmpleadosTabla";

function EmpleadosAdmin() {
  const [empleados, setEmpleados] = useState([]);
  const [permisos, setPermisos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [busqueda, setBusqueda] = useState("");

  const puedeLeer = permisos.some(
    (p) =>
      p.modulo === "empleados" &&
      p.accion === "leer" &&
      p.permitido === true
  );

  const puedeActualizar = permisos.some(
    (p) =>
      p.modulo === "empleados" &&
      p.accion === "actualizar" &&
      p.permitido === true
  );

  // Consultar empleados sin ocultar la tabla en las actualizaciones.
  const cargarEmpleados = useCallback(async (mostrarCarga = false) => {
    try {
      if (mostrarCarga) {
        setCargando(true);
      }

      setError("");

      const datos = await listarEmpleadosAPI();
      setEmpleados(Array.isArray(datos) ? datos : []);
    } catch (err) {
      setError(err.message || "No fue posible consultar los empleados.");
    } finally {
      setCargando(false);
    }
  }, []);

  // Consultar permisos efectivos.
  const consultarPermisos = useCallback(
    async (esCargaInicial = false) => {
      try {
        const datos = await obtenerMisPermisosAPI();
        const permisosActuales = Array.isArray(datos) ? datos : [];

        setPermisos(permisosActuales);

        const tieneLectura = permisosActuales.some(
          (p) =>
            p.modulo === "empleados" &&
            p.accion === "leer" &&
            p.permitido === true
        );

        if (tieneLectura) {
          await cargarEmpleados(esCargaInicial);
        } else {
          setEmpleados([]);
          setCargando(false);
          setError("");
        }
      } catch (err) {
        // Si falla una actualización automática,
        // conservamos los permisos y empleados anteriores.
        if (esCargaInicial) {
          setPermisos([]);
          setEmpleados([]);
          setCargando(false);
        }

        setError(
          err.message || "No fue posible consultar tus permisos."
        );
      }
    },
    [cargarEmpleados]
  );

  // Consulta inicial y actualización de permisos cada 10 segundos.
  useEffect(() => {
    consultarPermisos(true);

    const intervalo = setInterval(() => {
      consultarPermisos(false);
    }, 10000);

    return () => clearInterval(intervalo);
  }, [consultarPermisos]);

  // Desactivar empleado.
  const desactivarEmpleado = async (id) => {
    if (!puedeActualizar) {
      setError("No tienes permiso para realizar esta acción.");
      return;
    }

    const confirmar = window.confirm(
      "¿Estás segura de que deseas desactivar este empleado?"
    );

    if (!confirmar) return;

    try {
      setError("");
      setMensaje("");

      await desactivarEmpleadoAPI(id);

      setMensaje("Empleado desactivado correctamente.");

      await cargarEmpleados(false);
    } catch (err) {
      setError(err.message || "No fue posible desactivar el empleado.");
    }
  };

  // Buscar por nombre o correo.
  const empleadosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    if (!termino) return empleados;

    return empleados.filter((empleado) => {
      const nombre = [
        empleado.nombre,
        empleado.nombre_completo,
        empleado.apellido,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const correo = (
        empleado.correo || empleado.email || ""
      ).toLowerCase();

      return nombre.includes(termino) || correo.includes(termino);
    });
  }, [empleados, busqueda]);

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

        <div className="relative">
          <span className="mb-3 inline-flex rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300">
            Administración del sistema
          </span>

          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Gestión de empleados
          </h2>

          <p className="mt-2 max-w-xl text-sm text-emerald-100">
            Consulta y administra los empleados de la plataforma.
          </p>

          <div className="mt-5 h-1 w-16 rounded-full bg-amber-400" />
        </div>
      </div>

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

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-red-100 text-sm font-bold text-red-700">
            !
          </span>
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Contenido autorizado */}
      {puedeLeer ? (
        <>
          {/* Tarjetas de resumen */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

            <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#DCE9DF] text-emerald-800">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.126-1.277-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.126-1.277.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Total empleados</p>
                  <p className="text-2xl font-bold text-emerald-950">{totalEmpleados}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Empleados activos</p>
                  <p className="text-2xl font-bold text-emerald-800">{empleadosActivos}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Empleados inactivos</p>
                  <p className="text-2xl font-bold text-red-700">{empleadosInactivos}</p>
                </div>
              </div>
            </div>

          </div>

          {/* Buscador */}
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <label className="mb-2 block text-sm font-semibold text-emerald-950">
              Buscar empleado
            </label>

            <div className="relative">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" strokeLinejoin="round" d="m20 20-4-4" />
              </svg>

              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por nombre o correo electrónico..."
                className="w-full rounded-xl border border-emerald-100 bg-emerald-50/40 py-3 pl-12 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <p className="mt-3 text-xs text-gray-500">
              Mostrando {empleadosFiltrados.length} de {totalEmpleados} empleados.
            </p>
          </div>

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
              empleados={empleadosFiltrados}
              cargando={cargando}
              onDesactivar={desactivarEmpleado}
              puedeActualizar={puedeActualizar}
              busqueda={busqueda}
            />
          </div>
        </>
      ) : (
        !cargando && (
          <div className="rounded-2xl border border-amber-100 bg-amber-50 p-8 text-center">
            <p className="font-semibold text-amber-900">
              No tienes permiso para consultar los empleados.
            </p>
            <p className="mt-2 text-sm text-amber-800">
              Solicita al administrador que te asigne el permiso empleados.leer.
            </p>
          </div>
        )
      )}

    </section>
  );
}

export default EmpleadosAdmin;
