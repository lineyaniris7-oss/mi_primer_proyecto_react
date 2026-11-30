
function ServiciosTabla({
  servicios,
  cargando,
  onEditar,
  onDesactivar,
}) {
  if (cargando) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-10">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-700" />
        <p className="text-sm font-medium text-emerald-800">
          Cargando servicios...
        </p>
      </div>
    );
  }

  if (servicios.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCE9DF]">
          <span className="text-xl">🏞️</span>
        </div>

        <p className="text-sm font-semibold text-emerald-950">
          No hay servicios registrados.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto rounded-2xl bg-white">
      <table className="w-full table-fixed text-left text-xs">
        <thead className="bg-emerald-950 text-white">
          <tr>
            <th className="w-[23%] px-3 py-3 font-semibold">
              Nombre
            </th>

            <th className="w-[17%] px-3 py-3 font-semibold">
              Precio
            </th>

            <th className="w-[12%] px-3 py-3 font-semibold">
              Cupos
            </th>

            <th className="w-[18%] px-3 py-3 font-semibold">
              Duración
            </th>

            <th className="w-[30%] px-3 py-3 font-semibold">
              Acciones
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-emerald-100">
          {servicios.map((servicio) => (
            <tr
              key={servicio.id}
              className="bg-white transition-colors hover:bg-[#DCE9DF]/40"
            >
              <td className="break-words px-3 py-3 font-semibold text-emerald-950">
                {servicio.nombre}
              </td>

              <td className="break-words px-3 py-3 font-medium text-emerald-800">
                {Number(servicio.precio).toLocaleString("es-CO", {
                  style: "currency",
                  currency: "COP",
                  maximumFractionDigits: 0,
                })}
              </td>

              <td className="px-3 py-3 text-gray-700">
                <span className="inline-flex items-center rounded-full bg-[#DCE9DF] px-2 py-1 text-[11px] font-bold text-emerald-900">
                  {servicio.cupos}
                </span>
              </td>

              <td className="break-words px-3 py-3 text-gray-600">
                {servicio.duracion || "No especificada"}
              </td>

              <td className="px-3 py-3">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => onEditar(servicio)}
                    className="rounded-lg bg-amber-400 px-2.5 py-1.5 text-[10px] font-bold text-emerald-950 transition hover:bg-amber-300"
                  >
                    Editar
                  </button>

                  {onDesactivar && (
                    <button
                      type="button"
                      onClick={() => onDesactivar(servicio.id)}
                      className="rounded-lg bg-red-600 px-2.5 py-1.5 text-[10px] font-bold text-white transition hover:bg-red-700"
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
