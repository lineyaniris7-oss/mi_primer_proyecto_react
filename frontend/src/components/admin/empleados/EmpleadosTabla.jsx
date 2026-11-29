
function EmpleadosTabla({
  empleados,
  cargando,
  onDesactivar,
}) {
  if (cargando) {
    return (
      <p className="py-8 text-center text-gray-500">
        Cargando empleados...
      </p>
    );
  }

  if (!empleados.length) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
        <p className="text-gray-500">
          No hay empleados registrados.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-100 text-gray-700">
          <tr>
            <th className="px-5 py-4">ID</th>
            <th className="px-5 py-4">Correo electrónico</th>
            <th className="px-5 py-4">Estado</th>
            <th className="px-5 py-4">Acciones</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-200">
          {empleados.map((empleado) => (
            <tr key={empleado.id}>
              <td className="px-5 py-4">
                {empleado.id}
              </td>

              <td className="px-5 py-4">
                {empleado.correo}
              </td>

              <td className="px-5 py-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    empleado.activo
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {empleado.activo ? "Activo" : "Inactivo"}
                </span>
              </td>

              <td className="px-5 py-4">
                {empleado.activo && (
                  <button
                    type="button"
                    onClick={() => onDesactivar(empleado.id)}
                    className="rounded-lg bg-red-100 px-3 py-2 font-medium text-red-700 transition hover:bg-red-200"
                  >
                    Desactivar
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default EmpleadosTabla;
