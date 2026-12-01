
function EmpleadosTabla({
  empleados,
  cargando,
  onDesactivar,
  puedeActualizar = false,
  busqueda = "",
}) {
  if (cargando) {
    return (
      <div className="rounded-2xl border border-emerald-100 bg-white p-10 text-center">
        <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-800" />
        <p className="text-sm font-medium text-emerald-800">
          Cargando empleados...
        </p>
      </div>
    );
  }

  if (!empleados.length) {
    return (
      <div className="rounded-2xl border border-emerald-100 bg-white p-10 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCE9DF] text-emerald-800">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-7 w-7"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.7}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m16 0v-2a4 4 0 00-3-3.87M14 3.13a4 4 0 010 7.75M14 11H8a4 4 0 100-8h6a4 4 0 010 8z"
            />
          </svg>
        </div>

        <h3 className="font-bold text-emerald-950">
          {busqueda.trim()
            ? "No se encontraron empleados"
            : "No hay empleados registrados"}
        </h3>

        <p className="mt-2 text-sm text-gray-500">
          {busqueda.trim()
            ? "Intenta buscar con otro nombre o correo electrónico."
            : "Los usuarios con el rol Empleado aparecerán aquí."}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-left text-sm">
          <thead className="bg-emerald-950 text-xs font-semibold uppercase tracking-wider text-emerald-50">
            <tr>
              <th className="px-6 py-4">ID</th>
              <th className="px-6 py-4">Correo electrónico</th>
              <th className="px-6 py-4">Estado</th>
              <th className="px-6 py-4 text-center">Acciones</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-emerald-50">
            {empleados.map((empleado) => (
              <tr
                key={empleado.id}
                className="transition-colors hover:bg-emerald-50/50"
              >
                <td className="px-6 py-5 font-medium text-gray-500">
                  #{empleado.id}
                </td>

                <td className="px-6 py-5 font-medium text-emerald-950">
                  {empleado.correo || empleado.email || "Sin correo"}
                </td>

                <td className="px-6 py-5">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                      empleado.activo
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        empleado.activo
                          ? "bg-emerald-600"
                          : "bg-red-500"
                      }`}
                    />
                    {empleado.activo ? "Activo" : "Inactivo"}
                  </span>
                </td>

                <td className="px-6 py-5 text-center">
                  {empleado.activo ? (
                    <button
                      type="button"
                      disabled={!puedeActualizar}
                      onClick={() => onDesactivar(empleado.id)}
                      title={
                        puedeActualizar
                          ? "Desactivar empleado"
                          : "No tienes permiso para hacer esto."
                      }
                      className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                        puedeActualizar
                          ? "border-red-100 bg-red-50 text-red-700 hover:bg-red-100"
                          : "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400"
                      }`}
                    >
                      Desactivar
                    </button>
                  ) : (
                    <span className="text-xs text-gray-400">
                      Sin acciones disponibles
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-emerald-100 bg-emerald-50/40 px-6 py-3">
        <p className="text-xs text-gray-500">
          Desliza horizontalmente para consultar todas las columnas.
        </p>
      </div>
    </div>
  );
}

export default EmpleadosTabla;
