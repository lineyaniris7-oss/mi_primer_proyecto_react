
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
      <p className="text-gray-500 py-8 text-center">
        Cargando usuarios...
      </p>
    );
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          Gestión de usuarios
        </h2>

        <p className="text-gray-500 mt-1">
          Consulta y administra las cuentas registradas en la plataforma.
        </p>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded-lg">
          {error}
        </div>
      )}

      {mensaje && (
        <div className="bg-emerald-100 text-emerald-700 p-3 rounded-lg">
          {mensaje}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
          <h3 className="font-semibold text-gray-800">
            Usuarios registrados
          </h3>

          <span className="text-sm text-gray-500">
            Total: {usuarios.length}
          </span>
        </div>

        {/* Búsqueda y filtros */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre o correo..."
            className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-emerald-500"
          />

          <select
            value={filtroRol}
            onChange={(e) => setFiltroRol(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="Todos">Todos los roles</option>
            <option value="Cliente">Cliente</option>
            <option value="Empleado">Empleado</option>
            <option value="Administrador">Administrador</option>
          </select>
        </div>

        <p className="text-sm text-gray-500">
          Mostrando {usuariosFiltrados.length} de {usuarios.length} usuarios.
        </p>

        <UsuariosTabla
          usuarios={usuariosFiltrados}
          onCambiarEstado={cambiarEstado}
          onCambiarRol={cambiarRol}
          onEliminar={eliminarUsuario}
          actualizando={actualizando}
        />
      </div>
    </section>
  );
}

export default UsuariosAdmin;
