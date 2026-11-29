
function EventosTabla({
  eventos = [],
  cargando,
  onEditar,
  onDesactivar,
}) {
  const formatearFecha = (fecha) => {
    if (!fecha) return "Sin fecha";

    return new Date(`${fecha}T00:00:00`).toLocaleDateString(
      "es-CO",
      {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }
    );
  };

  const formatearPrecio = (precio) => {
    return Number(precio).toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    });
  };

  if (cargando) {
    return (
      <div className="rounded-xl bg-white p-8 text-center shadow-sm">
        <p className="text-gray-500">Cargando eventos...</p>
      </div>
    );
  }

  if (eventos.length === 0) {
    return (
      <div className="rounded-xl bg-white p-8 text-center shadow-sm">
        <h3 className="text-lg font-semibold text-gray-700">
          No hay eventos registrados
        </h3>

        <p className="mt-2 text-gray-500">
          Cuando se creen eventos, aparecerán aquí.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
      <table className="w-full min-w-[750px] text-left">
        <thead className="bg-gray-100 text-sm text-gray-600">
          <tr>
            <th className="px-5 py-4">Evento</th>
            <th className="px-5 py-4">Fecha</th>
            <th className="px-5 py-4">Precio</th>
            <th className="px-5 py-4">Capacidad</th>
            <th className="px-5 py-4">Estado</th>

            {(onEditar || onDesactivar) && (
              <th className="px-5 py-4 text-center">
                Acciones
              </th>
            )}
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {eventos.map((evento) => (
            <tr
              key={evento.id}
              className="transition hover:bg-gray-50"
            >
              <td className="px-5 py-4">
                <span className="font-semibold text-gray-800">
                  {evento.nombre}
                </span>
              </td>

              <td className="px-5 py-4 text-gray-600">
                {formatearFecha(evento.fecha)}
              </td>

              <td className="px-5 py-4 text-gray-600">
                {formatearPrecio(evento.precio)}
              </td>

              <td className="px-5 py-4 text-gray-600">
                {evento.capacidad ?? 30} personas
              </td>

              <td className="px-5 py-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    evento.activo
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {evento.activo ? "Activo" : "Inactivo"}
                </span>
              </td>

              {(onEditar || onDesactivar) && (
                <td className="px-5 py-4">
                  <div className="flex items-center justify-center gap-2">
                    {onEditar && (
                      <button
                        type="button"
                        onClick={() => onEditar(evento)}
                        className="rounded-lg bg-blue-100 px-3 py-2 text-sm font-medium text-blue-700 transition hover:bg-blue-200"
                      >
                        Editar
                      </button>
                    )}

                    {onDesactivar && evento.activo && (
                      <button
                        type="button"
                        onClick={() => onDesactivar(evento.id)}
                        className="rounded-lg bg-red-100 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-200"
                      >
                        Desactivar
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default EventosTabla;
