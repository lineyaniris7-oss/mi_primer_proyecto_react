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

  const hayAcciones = Boolean(onEditar || onDesactivar);

  // Etiqueta de estado (se usa en la tabla y en las tarjetas)
  const renderEstado = (evento) => (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
        evento.activo
          ? "bg-emerald-100 text-emerald-800"
          : "bg-red-50 text-red-700"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          evento.activo ? "bg-emerald-600" : "bg-red-500"
        }`}
      />
      {evento.activo ? "Activo" : "Inactivo"}
    </span>
  );

  // Botones de acciones (se usan en la tabla y en las tarjetas)
  const renderAcciones = (evento) => (
    <div className="flex items-center gap-2">
      {onEditar && (
        <button
          type="button"
          onClick={() => onEditar(evento)}
          className="whitespace-nowrap rounded-lg border border-emerald-200 bg-[#DCE9DF] px-3 py-1.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-200"
        >
          Editar
        </button>
      )}

      {onDesactivar && evento.activo && (
        <button
          type="button"
          onClick={() => onDesactivar(evento.id)}
          className="whitespace-nowrap rounded-lg border border-red-100 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
        >
          Desactivar
        </button>
      )}
    </div>
  );

  if (cargando) {
    return (
      <div className="rounded-3xl border border-emerald-100 bg-white p-12 text-center shadow-sm">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-800" />
        <p className="text-sm font-medium text-emerald-800">
          Cargando eventos...
        </p>
      </div>
    );
  }

  if (eventos.length === 0) {
    return (
      <div className="rounded-3xl border border-emerald-100 bg-white px-6 py-14 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#DCE9DF]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8 text-emerald-800"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.7}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 011 1v14H4V6a1 1 0 011-1z"
            />
          </svg>
        </div>

        <h3 className="text-lg font-bold text-emerald-950">
          No hay eventos registrados
        </h3>

        <p className="mt-2 text-sm text-gray-500">
          Cuando se creen eventos, aparecerán aquí.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-emerald-100 px-5 py-4">
        <div>
          <h3 className="text-base font-bold text-emerald-950">
            Eventos registrados
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Consulta la información y el estado de cada evento.
          </p>
        </div>

        <span className="shrink-0 rounded-full bg-[#DCE9DF] px-3 py-1.5 text-xs font-bold text-emerald-900">
          {eventos.length} {eventos.length === 1 ? "evento" : "eventos"}
        </span>
      </div>

      {/* TABLA: pantallas medianas y grandes (sin scroll horizontal) */}
      <div className="hidden md:block">
        <table className="w-full table-auto text-left">
          <thead className="bg-emerald-950 text-xs font-semibold uppercase tracking-wider text-emerald-50">
            <tr>
              <th className="px-4 py-3">Evento</th>
              <th className="px-3 py-3">Fecha</th>
              <th className="px-3 py-3">Precio</th>
              <th className="px-3 py-3">Capacidad</th>
              <th className="px-3 py-3">Estado</th>

              {hayAcciones && (
                <th className="px-4 py-3 text-center">Acciones</th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-emerald-50">
            {eventos.map((evento) => (
              <tr
                key={evento.id}
                className="transition-colors duration-200 hover:bg-[#DCE9DF]"
              >
                <td className="px-4 py-3">
                  <span className="text-sm font-semibold text-emerald-950">
                    {evento.nombre}
                  </span>
                  <p className="mt-0.5 text-xs text-gray-400">
                    ID: {evento.id}
                  </p>
                </td>

                <td className="px-3 py-3 text-sm text-gray-600">
                  {formatearFecha(evento.fecha)}
                </td>

                <td className="whitespace-nowrap px-3 py-3 text-sm font-semibold text-emerald-900">
                  {formatearPrecio(evento.precio)}
                </td>

                <td className="whitespace-nowrap px-3 py-3 text-sm text-gray-600">
                  {evento.capacidad ?? 30} personas
                </td>

                <td className="px-3 py-3">{renderEstado(evento)}</td>

                {hayAcciones && (
                  <td className="px-4 py-3">
                    <div className="flex justify-center">
                      {renderAcciones(evento)}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* TARJETAS: pantallas pequeñas (en vez de tabla) */}
      <div className="divide-y divide-emerald-50 md:hidden">
        {eventos.map((evento) => (
          <div key={evento.id} className="px-5 py-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-emerald-950">
                  {evento.nombre}
                </p>
                <p className="mt-0.5 text-xs text-gray-400">
                  ID: {evento.id}
                </p>
              </div>

              {renderEstado(evento)}
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase text-gray-400">
                  Fecha
                </dt>
                <dd className="text-gray-600">
                  {formatearFecha(evento.fecha)}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold uppercase text-gray-400">
                  Precio
                </dt>
                <dd className="font-semibold text-emerald-900">
                  {formatearPrecio(evento.precio)}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold uppercase text-gray-400">
                  Capacidad
                </dt>
                <dd className="text-gray-600">
                  {evento.capacidad ?? 30} personas
                </dd>
              </div>
            </dl>

            {hayAcciones && (
              <div className="mt-3">{renderAcciones(evento)}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default EventosTabla;