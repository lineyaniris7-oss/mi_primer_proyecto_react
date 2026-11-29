
function ServiciosTabla({
  servicios,
  cargando,
  onEditar,
  onDesactivar,
}) {
  if (cargando) {
    return (
      <p className="py-6 text-center text-gray-500">
        Cargando servicios...
      </p>
    );
  }

  if (servicios.length === 0) {
    return (
      <p className="py-6 text-center text-gray-500">
        No hay servicios registrados.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow-md">
      <table className="w-full text-left text-sm">
        <thead className="bg-emerald-800 text-white">
          <tr>
            <th className="px-4 py-3">Nombre</th>
            <th className="px-4 py-3">Precio</th>
            <th className="px-4 py-3">Cupos</th>
            <th className="px-4 py-3">Duración</th>
            <th className="px-4 py-3">Acciones</th>
          </tr>
        </thead>

        <tbody>
          {servicios.map((servicio) => (
            <tr
              key={servicio.id}
              className="border-b border-gray-100 hover:bg-gray-50"
            >
              <td className="px-4 py-3 font-medium text-gray-800">
                {servicio.nombre}
              </td>

              <td className="px-4 py-3">
                {Number(servicio.precio).toLocaleString("es-CO", {
                  style: "currency",
                  currency: "COP",
                  maximumFractionDigits: 0,
                })}
              </td>

              <td className="px-4 py-3">
                {servicio.cupos}
              </td>

              <td className="px-4 py-3">
                {servicio.duracion || "No especificada"}
              </td>

              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onEditar(servicio)}
                    className="rounded-lg bg-blue-600 px-3 py-2 text-white hover:bg-blue-700"
                  >
                    Editar
                  </button>

                  {onDesactivar && (
                    <button
                      type="button"
                      onClick={() => onDesactivar(servicio.id)}
                      className="rounded-lg bg-red-600 px-3 py-2 text-white hover:bg-red-700"
                    >
                      Desactivar
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ServiciosTabla;
