
function UsuariosTabla({
  usuarios,
  onCambiarEstado,
  onCambiarRol,
  onEliminar,
  actualizando,
}) {
  if (usuarios.length === 0) {
    return (
      <p className="text-center text-gray-500 py-8">
        No hay usuarios que coincidan con la búsqueda.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-emerald-50 text-emerald-900">
          <tr>
            <th className="p-3">ID</th>
            <th className="p-3">Nombre</th>
            <th className="p-3">Correo</th>
            <th className="p-3">Rol</th>
            <th className="p-3">Estado</th>
            <th className="p-3">Acciones</th>
          </tr>
        </thead>

        <tbody>
          {usuarios.map((usuario) => {
            const procesando = actualizando === usuario.id;

            return (
              <tr
                key={usuario.id}
                className="border-b border-gray-200 hover:bg-gray-50"
              >
                <td className="p-3">{usuario.id}</td>

                <td className="p-3">
                  {usuario.nombre || "No registrado"}
                </td>

                <td className="p-3">
                  {usuario.correo}
                </td>

                {/* Cambiar rol */}
                <td className="p-3">
                  <select
                    value={usuario.rol}
                    onChange={(e) =>
                      onCambiarRol(usuario, e.target.value)
                    }
                    disabled={procesando}
                    className="border border-gray-300 rounded-lg px-2 py-2 bg-white outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50"
                  >
                    <option value="Cliente">Cliente</option>
                    <option value="Empleado">Empleado</option>
                    <option value="Administrador">Administrador</option>
                  </select>
                </td>

                {/* Estado de la cuenta */}
                <td className="p-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      usuario.activo
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {usuario.activo ? "Activo" : "Inactivo"}
                  </span>
                </td>

                {/* Acciones */}
                <td className="p-3">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      onClick={() => onCambiarEstado(usuario)}
                      disabled={procesando}
                      className={`px-3 py-2 rounded-lg text-white text-xs font-semibold disabled:opacity-50 ${
                        usuario.activo
                          ? "bg-red-600 hover:bg-red-700"
                          : "bg-emerald-600 hover:bg-emerald-700"
                      }`}
                    >
                      {procesando
                        ? "Procesando..."
                        : usuario.activo
                          ? "Desactivar"
                          : "Activar"}
                    </button>

                    <button
                      type="button"
                      onClick={() => onEliminar(usuario)}
                      disabled={procesando}
                      className="px-3 py-2 rounded-lg bg-gray-700 hover:bg-gray-800 text-white text-xs font-semibold disabled:opacity-50"
                    >
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default UsuariosTabla;
