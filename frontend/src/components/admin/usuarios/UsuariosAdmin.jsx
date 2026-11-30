
import { useEffect, useMemo, useState } from "react";

import UsuariosTabla from "./UsuariosTabla";

import {
  listarUsuariosAPI,
  cambiarEstadoUsuarioAPI,
  cambiarRolUsuarioAPI,
  eliminarUsuarioAPI,
} from "../../../services/usuarioService";

function UsuariosAdmin() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [busqueda, setBusqueda] = useState("");
  const [filtroRol, setFiltroRol] = useState("Todos");

  // Consultar usuarios
  const cargarUsuarios = async () => {
    try {
      setCargando(true);
      setError("");

      const datos = await listarUsuariosAPI();

      setUsuarios(datos);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  // Filtrar usuarios por nombre, correo y rol
  const usuariosFiltrados = useMemo(() => {
    return usuarios.filter((usuario) => {
      const termino = busqueda.trim().toLowerCase();

      const coincideBusqueda =
        (usuario.nombre || "").toLowerCase().includes(termino) ||
        usuario.correo.toLowerCase().includes(termino);

      const coincideRol =
        filtroRol === "Todos" || usuario.rol === filtroRol;

      return coincideBusqueda && coincideRol;
    });
  }, [usuarios, busqueda, filtroRol]);

  // Activar o desactivar un usuario
  const cambiarEstado = async (usuario) => {
    const nuevoEstado = !usuario.activo;
    const accion = nuevoEstado ? "activar" : "desactivar";

    const confirmar = window.confirm(
      `¿Estás segura de que deseas ${accion} a ${usuario.correo}?`
    );

    if (!confirmar) return;

    try {
      setActualizando(usuario.id);
      setError("");
      setMensaje("");

      const respuesta = await cambiarEstadoUsuarioAPI(
        usuario.id,
        nuevoEstado
      );

      setUsuarios((actuales) =>
        actuales.map((item) =>
          item.id === usuario.id
            ? { ...item, activo: respuesta.activo }
            : item
        )
      );

      setMensaje(respuesta.mensaje || "Estado actualizado correctamente.");
    } catch (err) {
      setError(err.message);
    } finally {
      setActualizando(null);
    }
  };

  // Cambiar el rol de un usuario
  const cambiarRol = async (usuario, nuevoRol) => {
    if (nuevoRol === usuario.rol) return;

    const confirmar = window.confirm(
      `¿Deseas cambiar el rol de ${usuario.correo} a ${nuevoRol}?`
    );

    if (!confirmar) return;

    try {
      setActualizando(usuario.id);
      setError("");
      setMensaje("");

      const respuesta = await cambiarRolUsuarioAPI(
        usuario.id,
        nuevoRol
      );

      setUsuarios((actuales) =>
        actuales.map((item) =>
          item.id === usuario.id
            ? { ...item, rol: respuesta.rol || nuevoRol }
            : item
        )
      );

      setMensaje(respuesta.mensaje || "Rol actualizado correctamente.");
    } catch (err) {
      setError(err.message);
    } finally {
      setActualizando(null);
    }
  };

  // Eliminar un usuario
  const eliminarUsuario = async (usuario) => {
    const confirmar = window.confirm(
      `¿Estás segura de que deseas eliminar la cuenta de ${usuario.correo}? Esta acción no se puede deshacer.`
    );

    if (!confirmar) return;

    try {
      setActualizando(usuario.id);
      setError("");
      setMensaje("");

      const respuesta = await eliminarUsuarioAPI(usuario.id);

      setUsuarios((actuales) =>
        actuales.filter((item) => item.id !== usuario.id)
      );

      setMensaje(respuesta.mensaje || "Usuario eliminado correctamente.");
    } catch (err) {
      setError(err.message);
    } finally {
      setActualizando(null);
    }
  };

  if (cargando) {
    return (
      <div className="flex min-h-[300px] items-center justify-center rounded-3xl bg-white shadow-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-800" />
          <p className="text-sm font-medium text-emerald-900">
            Cargando usuarios...
          </p>
        </div>
      </div>
    );
  }

  return (
    <section className="space-y-6">

      {/* ENCABEZADO */}
      <div className="relative overflow-hidden rounded-3xl bg-emerald-950 px-6 py-8 shadow-md sm:px-8">

        <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-white/5" />
        <div className="absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-amber-400/5" />

        <div className="relative">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
            Administración
          </span>

          <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Gestión de usuarios
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-emerald-100 sm:text-base">
            Consulta y administra las cuentas registradas en la plataforma.
          </p>

          <div className="mt-5 h-1 w-16 rounded-full bg-amber-400" />
        </div>
      </div>

      {/* MENSAJES */}
      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {mensaje && (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          {mensaje}
        </div>
      )}

      {/* CONTENIDO */}
      <div className="space-y-5 rounded-3xl border border-emerald-100/70 bg-white p-5 shadow-sm sm:p-7">

        {/* TÍTULO Y TOTAL */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h3 className="text-lg font-bold text-emerald-950">
              Usuarios registrados
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Administra las cuentas y sus permisos.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2">
            <span className="text-sm font-medium text-emerald-900">
              Total:
            </span>

            <span className="text-lg font-bold text-emerald-800">
              {usuarios.length}
            </span>
          </div>

        </div>

        <div className="h-px bg-emerald-100" />

        {/* BÚSQUEDA Y FILTROS */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

          <div className="space-y-2">
            <label
              htmlFor="buscar-usuario"
              className="text-sm font-semibold text-emerald-950"
            >
              Buscar usuario
            </label>

            <input
              id="buscar-usuario"
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre o correo..."
              className="w-full rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="filtro-rol"
              className="text-sm font-semibold text-emerald-950"
            >
              Filtrar por rol
            </label>

            <select
              id="filtro-rol"
              value={filtroRol}
              onChange={(e) => setFiltroRol(e.target.value)}
              className="w-full rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            >
              <option value="Todos">Todos los roles</option>
              <option value="Cliente">Cliente</option>
              <option value="Empleado">Empleado</option>
              <option value="Administrador">Administrador</option>
            </select>
          </div>

        </div>

        {/* RESULTADOS */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#DCE9DF]/60 px-4 py-3">
          <p className="text-sm text-emerald-900">
            Mostrando{" "}
            <span className="font-bold">
              {usuariosFiltrados.length}
            </span>{" "}
            de{" "}
            <span className="font-bold">
              {usuarios.length}
            </span>{" "}
            usuarios.
          </p>
        </div>

        {/* TABLA */}
        <div className="overflow-hidden rounded-2xl border border-emerald-100">
          <UsuariosTabla
            usuarios={usuariosFiltrados}
            onCambiarEstado={cambiarEstado}
            onCambiarRol={cambiarRol}
            onEliminar={eliminarUsuario}
            actualizando={actualizando}
          />
        </div>

      </div>
    </section>
  );
}

export default UsuariosAdmin;
