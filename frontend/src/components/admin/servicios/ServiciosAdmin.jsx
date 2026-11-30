
import { useEffect, useState } from "react";

import { obtenerSesion } from "../../../services/authService";

import {
  listarServiciosAPI,
  crearServicioAPI,
  actualizarServicioAPI,
  desactivarServicioAPI,
} from "../../../services/servicioService";

import ServicioFormulario from "./ServicioFormulario";
import ServiciosTabla from "./ServiciosTabla";

function ServiciosAdmin() {
  const [servicios, setServicios] = useState([]);
  const [servicioEditando, setServicioEditando] = useState(null);

  const [busqueda, setBusqueda] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const sesion = obtenerSesion();
  const esAdministrador =
    sesion?.usuario?.rol === "Administrador";

  // CARGAR SERVICIOS
  const cargarServicios = async () => {
    try {
      setCargando(true);
      setError("");

      const datos = await listarServiciosAPI();
      setServicios(datos);
    } catch (error) {
      setError(error.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarServicios();
  }, []);

  // FILTRAR SERVICIOS POR NOMBRE
  const serviciosFiltrados = servicios.filter((servicio) =>
    servicio.nombre
      ?.toLowerCase()
      .includes(busqueda.trim().toLowerCase())
  );

  // ABRIR FORMULARIO
  const abrirFormulario = (servicio = null) => {
    setError("");
    setMensaje("");
    setServicioEditando(servicio);
    setModalAbierto(true);
  };

  // CERRAR FORMULARIO
  const cerrarFormulario = () => {
    setModalAbierto(false);
    setServicioEditando(null);
    setError("");
  };

  // CREAR O ACTUALIZAR SERVICIO
  const guardarServicio = async (datos) => {
    setError("");
    setMensaje("");

    try {
      setGuardando(true);

      if (servicioEditando) {
        await actualizarServicioAPI(servicioEditando.id, datos);
      } else {
        await crearServicioAPI(datos);
      }

      await cargarServicios();
      cerrarFormulario();

      setMensaje(
        servicioEditando
          ? "Servicio actualizado correctamente."
          : "Servicio creado correctamente."
      );
    } catch (error) {
      setError(error.message);
    } finally {
      setGuardando(false);
    }
  };

  // DESACTIVAR SERVICIO: SOLO ADMINISTRADOR
  const desactivarServicio = async (id) => {
    if (!esAdministrador) return;

    const confirmar = window.confirm(
      "¿Estás segura de que deseas desactivar este servicio?"
    );

    if (!confirmar) return;

    setError("");
    setMensaje("");

    try {
      await desactivarServicioAPI(id);
      await cargarServicios();

      setMensaje("Servicio desactivado correctamente.");
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <section className="space-y-6">

      {/* ENCABEZADO */}
      <div className="relative overflow-hidden rounded-3xl bg-emerald-950 p-6 text-white shadow-lg sm:p-8">
        <div className="absolute -right-10 -top-12 h-44 w-44 rounded-full border-[22px] border-amber-400/10" />
        <div className="absolute -bottom-16 right-32 h-36 w-36 rounded-full bg-emerald-800/40" />

        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="mb-3 inline-block rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
              Administración
            </span>

            <h2 className="text-2xl font-bold sm:text-3xl">
              Servicios turísticos
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-emerald-100">
              {esAdministrador
                ? "Administra las experiencias turísticas de Antioquia."
                : "Consulta, crea y actualiza los servicios turísticos."}
            </p>

            <div className="mt-4 h-1 w-16 rounded-full bg-amber-400" />
          </div>

          <button
            type="button"
            onClick={() => abrirFormulario()}
            className="shrink-0 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-emerald-950 shadow-sm transition hover:bg-amber-300"
          >
            + Crear servicio
          </button>
        </div>
      </div>

      {/* CONTENIDO */}
      <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">

        {/* BUSCADOR */}
        <div className="mb-6">
          <label
            htmlFor="buscar-servicio"
            className="mb-2 block text-sm font-semibold text-emerald-950"
          >
            Buscar servicio
          </label>

          <input
            id="buscar-servicio"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Escribe el nombre del servicio..."
            className="w-full rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm text-emerald-950 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        {/* MENSAJES */}
        {mensaje && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-[#DCE9DF] p-3 text-sm font-medium text-emerald-900">
            {mensaje}
          </div>
        )}

        {error && !modalAbierto && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {/* TABLA DE SERVICIOS */}
        {!cargando && serviciosFiltrados.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-[#DCE9DF]/50 px-4 py-12 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
              <span className="text-2xl">🏞️</span>
            </div>

            <p className="font-semibold text-emerald-950">
              {busqueda.trim()
                ? "No se encontraron servicios con ese nombre."
                : "No hay servicios registrados."}
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Los servicios registrados aparecerán aquí.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-emerald-100">
            <ServiciosTabla
              servicios={serviciosFiltrados}
              cargando={cargando}
              onEditar={abrirFormulario}
              onDesactivar={esAdministrador ? desactivarServicio : null}
            />
          </div>
        )}
      </div>

      {/* MODAL DEL FORMULARIO */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-3 backdrop-blur-sm sm:p-5">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl shadow-2xl">
            <ServicioFormulario
              key={servicioEditando?.id ?? "nuevo"}
              servicio={servicioEditando}
              onGuardar={guardarServicio}
              onCerrar={cerrarFormulario}
              guardando={guardando}
              error={error}
            />
          </div>
        </div>
      )}
    </section>
  );
}

export default ServiciosAdmin;
