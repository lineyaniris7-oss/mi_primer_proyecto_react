
function UsuariosTabla({
  usuarios,
  roles = [],
  onCambiarEstado,
  onCambiarRol,
  onEliminar,
  onGestionarPermisos,
  actualizando,
}) {
  if (usuarios.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCE9DF]">
          <span className="text-xl">👥</span>
        </div>

        <p className="text-sm font-semibold text-emerald-950">
          No hay usuarios que coincidan con la búsqueda.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[850px] table-fixed text-left text-xs">
        <thead className="bg-emerald-950 text-white">
          <tr>
            <th className="w-[6%] px-2 py-3 font-semibold">ID</th>
            <th className="w-[15%] px-2 py-3 font-semibold">Nombre</th>
            <th className="w-[21%] px-2 py-3 font-semibold">Correo</th>
            <th className="w-[15%] px-2 py-3 font-semibold">Rol</th>
            <th className="w-[11%] px-2 py-3 font-semibold">Estado</th>
            <th className="w-[32%] px-2 py-3 font-semibold">Acciones</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-emerald-100">
          {usuarios.map((usuario) => {
            const procesando = actualizando === usuario.id;

            return (
              <tr
                key={usuario.id}
                className="bg-white transition-colors hover:bg-[#DCE9DF]/40"
              >
                <td className="break-words px-2 py-3 font-semibold text-emerald-800">
                  #{usuario.id}
                </td>

                <td className="break-words px-2 py-3 font-medium text-emerald-950">
                  {usuario.nombre || "No registrado"}
                </td>

                <td className="break-all px-2 py-3 text-gray-600">
                  {usuario.correo}
                </td>

                <td className="px-2 py-3">
                  <select
                    value={usuario.rol}
                    onChange={(e) =>
                      onCambiarRol(usuario, e.target.value)
                    }
                    disabled={procesando}
                    aria-label={`Cambiar rol de ${usuario.correo}`}
                    className="w-full min-w-0 rounded-lg border border-emerald-100 bg-white px-1 py-1.5 text-[11px] font-medium text-emerald-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {roles.map((rol) => (
                      <option key={rol.id} value={rol.nombre}>
                        {rol.nombre}
                      </option>
                    ))}
                  </select>
                </td>

                <td className="px-2 py-3">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${
                      usuario.activo
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        usuario.activo
                          ? "bg-emerald-600"
                          : "bg-red-500"
                      }`}
                    />
                    {usuario.activo ? "Activo" : "Inactivo"}
                  </span>
                </td>

                <td className="px-2 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => onGestionarPermisos(usuario)}
                      disabled={procesando}
                      className="rounded-lg bg-blue-700 px-2 py-1.5 text-[10px] font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Permisos
                    </button>

                    <button
                      type="button"
                      onClick={() => onCambiarEstado(usuario)}
                      disabled={procesando}
                      className={`rounded-lg px-2 py-1.5 text-[10px] font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        usuario.activo
                          ? "bg-amber-600 hover:bg-amber-700"
                          : "bg-emerald-800 hover:bg-emerald-950"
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
                      className="rounded-lg bg-red-600 px-2 py-1.5 text-[10px] font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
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
