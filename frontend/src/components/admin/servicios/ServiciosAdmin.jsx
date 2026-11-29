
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
    <section>
      {/* ENCABEZADO */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Servicios turísticos
          </h2>

          <p className="mt-1 text-gray-500">
            {esAdministrador
              ? "Administra las experiencias turísticas de Antioquia."
              : "Consulta, crea y actualiza los servicios turísticos."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => abrirFormulario()}
          className="rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800"
        >
          + Crear servicio
        </button>
      </div>

      {/* BUSCADOR */}
      <div className="mb-6">
        <label
          htmlFor="buscar-servicio"
          className="mb-2 block text-sm font-semibold text-gray-700"
        >
          Buscar servicio
        </label>

        <input
          id="buscar-servicio"
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Escribe el nombre del servicio..."
          className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
        />
      </div>

      {/* MENSAJES */}
      {mensaje && (
        <div className="mb-4 rounded-lg bg-green-100 p-3 text-green-800">
          {mensaje}
        </div>
      )}

      {error && !modalAbierto && (
        <div className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
          {error}
        </div>
      )}

      {/* TABLA DE SERVICIOS */}
      {!cargando && serviciosFiltrados.length === 0 ? (
        <p className="py-6 text-center text-gray-500">
          {busqueda.trim()
            ? "No se encontraron servicios con ese nombre."
            : "No hay servicios registrados."}
        </p>
      ) : (
        <ServiciosTabla
          servicios={serviciosFiltrados}
          cargando={cargando}
          onEditar={abrirFormulario}
          onDesactivar={esAdministrador ? desactivarServicio : null}
        />
      )}

      {/* MODAL DEL FORMULARIO */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl">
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
