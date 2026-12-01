
import { useState } from "react";

function ReservasTabla({
  reservas,
  cargando,
  onEditar,
  onCancelar,
  puedeEditarServicio = false,
  puedeCancelarServicio = false,
  puedeEditarEvento = false,
  puedeCancelarEvento = false,
}) {
  const [filtroEstado, setFiltroEstado] = useState("todas");
  const [filtroTipo, setFiltroTipo] = useState("todas");
  const [cancelandoId, setCancelandoId] = useState(null);

  // Filtrar por estado y tipo
  const reservasFiltradas = reservas.filter((reserva) => {
    const coincideEstado =
      filtroEstado === "todas" ||
      reserva.estado === filtroEstado;

    const coincideTipo =
      filtroTipo === "todas" ||
      reserva.tipo === filtroTipo;

    return coincideEstado && coincideTipo;
  });

  const coloresEstado = {
    pendiente: "bg-amber-100 text-amber-800",
    confirmada: "bg-emerald-100 text-emerald-800",
    cancelada: "bg-red-100 text-red-800",
  };

  // Cancelar reserva
  const manejarCancelacion = async (reserva) => {
    const clave = `${reserva.tipo}-${reserva.id}`;

    try {
      setCancelandoId(clave);
      await onCancelar(reserva);
    } finally {
      setCancelandoId(null);
    }
  };

  if (cargando) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-700" />
        <p className="text-sm font-medium text-emerald-900">
          Cargando reservas...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">

      {/* FILTRO POR TIPO */}
      <div className="rounded-2xl border border-emerald-100 bg-[#DCE9DF]/50 p-4">
        <h3 className="mb-3 text-sm font-bold text-emerald-950">
          Tipo de reserva
        </h3>

        <div className="flex flex-wrap gap-2">
          {[
            { valor: "todas", texto: "Todas" },
            { valor: "servicio", texto: "Servicios" },
            { valor: "evento", texto: "Eventos" },
          ].map((opcion) => (
            <button
              key={opcion.valor}
              type="button"
              onClick={() => setFiltroTipo(opcion.valor)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                filtroTipo === opcion.valor
                  ? "bg-emerald-950 text-white shadow-sm"
                  : "border border-emerald-100 bg-white text-emerald-900 hover:bg-emerald-50"
              }`}
            >
              {opcion.texto}
            </button>
          ))}
        </div>
      </div>

      {/* FILTRO POR ESTADO */}
      <div className="rounded-2xl border border-emerald-100 bg-white p-4">
        <h3 className="mb-3 text-sm font-bold text-emerald-950">
          Estado de la reserva
        </h3>

        <div className="flex flex-wrap gap-2">
          {[
            { valor: "todas", texto: "Todas" },
            { valor: "pendiente", texto: "Pendientes" },
            { valor: "confirmada", texto: "Confirmadas" },
            { valor: "cancelada", texto: "Canceladas" },
          ].map((opcion) => (
            <button
              key={opcion.valor}
              type="button"
              onClick={() => setFiltroEstado(opcion.valor)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                filtroEstado === opcion.valor
                  ? "bg-amber-400 text-emerald-950 shadow-sm"
                  : "border border-emerald-100 bg-white text-emerald-900 hover:bg-emerald-50"
              }`}
            >
              {opcion.texto}
            </button>
          ))}
        </div>
      </div>

      {/* TABLA */}
      <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white">

        {/* ENCABEZADO DE LA TABLA */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-950 px-4 py-3">
          <h3 className="text-sm font-bold text-white">
            Reservas registradas
          </h3>

          <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-emerald-950">
            {reservasFiltradas.length} registros
          </span>
        </div>

        {reservasFiltradas.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#DCE9DF] text-xl text-emerald-900">
              <span>⌕</span>
            </div>

            <p className="text-sm font-semibold text-emerald-950">
              No hay reservas para estos filtros.
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Intenta seleccionar otro tipo o estado.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-fixed text-left text-xs">
              <thead className="bg-[#DCE9DF] text-emerald-950">
                <tr>
                  <th className="w-[6%] px-2 py-3 font-bold sm:px-3">
                    ID
                  </th>

                  <th className="w-[10%] px-2 py-3 font-bold sm:px-3">
                    Tipo
                  </th>

                  <th className="w-[16%] px-2 py-3 font-bold sm:px-3">
                    Cliente
                  </th>

                  <th className="w-[18%] px-2 py-3 font-bold sm:px-3">
                    Servicio / Evento
                  </th>

                  <th className="w-[12%] px-2 py-3 font-bold sm:px-3">
                    Fecha
                  </th>

                  <th className="w-[7%] px-2 py-3 font-bold sm:px-3">
                    Pers.
                  </th>

                  <th className="w-[12%] px-2 py-3 font-bold sm:px-3">
                    Estado
                  </th>

                  <th className="w-[19%] px-2 py-3 font-bold sm:px-3">
                    Acciones
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-emerald-50">
                {reservasFiltradas.map((reserva) => {
                  const estaCancelada =
                    reserva.estado === "cancelada";

                  const clave = `${reserva.tipo}-${reserva.id}`;
                  const esEvento = reserva.tipo === "evento";

                  const puedeEditar = esEvento
                    ? puedeEditarEvento
                    : puedeEditarServicio;

                  const puedeCancelar = esEvento
                    ? puedeCancelarEvento
                    : puedeCancelarServicio;

                  const nombreCliente = esEvento
                    ? `${reserva.nombre_cliente || ""} ${
                        reserva.apellido_cliente || ""
                      }`.trim() || `Cliente #${reserva.cliente_id}`
                    : reserva.nombre_cliente
                      ? `${reserva.nombre_cliente} ${
                          reserva.apellido_cliente || ""
                        }`.trim()
                      : `Cliente #${reserva.cliente_id}`;

                  const nombreServicioEvento = esEvento
                    ? reserva.nombre_evento || `Evento #${reserva.evento_id}`
                    : reserva.nombre_servicio || `Servicio #${reserva.servicio_id}`;

                  const fecha = esEvento
                    ? reserva.fecha_evento
                    : reserva.fecha_reserva;

                  return (
                    <tr
                      key={clave}
                      className="transition hover:bg-[#DCE9DF]/40"
                    >
                      <td className="break-words px-2 py-3 font-semibold text-emerald-950 sm:px-3">
                        {reserva.id}
                      </td>

                      <td className="px-2 py-3 sm:px-3">
                        <span
                          className={`inline-block rounded-full px-2 py-1 text-[10px] font-bold ${
                            esEvento
                              ? "bg-amber-100 text-amber-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {esEvento ? "Evento" : "Servicio"}
                        </span>
                      </td>

                      <td className="break-words px-2 py-3 font-medium text-gray-700 sm:px-3">
                        {nombreCliente}
                      </td>

                      <td className="break-words px-2 py-3 text-gray-600 sm:px-3">
                        {nombreServicioEvento}
                      </td>

                      <td className="break-words px-2 py-3 text-gray-600 sm:px-3">
                        {fecha
                          ? new Date(
                              `${fecha}T00:00:00`
                            ).toLocaleDateString("es-CO")
                          : "Sin fecha"}
                      </td>

                      <td className="px-2 py-3 text-center font-semibold text-emerald-950 sm:px-3">
                        {reserva.personas}
                      </td>

                      <td className="px-2 py-3 sm:px-3">
                        <span
                          className={`inline-block rounded-full px-2 py-1 text-[10px] font-bold ${
                            coloresEstado[reserva.estado] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {reserva.estado}
                        </span>
                      </td>

                      <td className="px-2 py-3 sm:px-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEditar(reserva)}
                            disabled={estaCancelada || !puedeEditar}
                            title={
                              !puedeEditar
                                ? "No tienes permiso para hacer esto."
                                : estaCancelada
                                  ? "Esta reserva está cancelada."
                                  : "Editar reserva"
                            }
                            className="rounded-lg bg-amber-400 px-2 py-1.5 text-[10px] font-bold text-emerald-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Editar
                          </button>

                          {!estaCancelada && (
                            <button
                              type="button"
                              onClick={() =>
                                manejarCancelacion(reserva)
                              }
                              disabled={
                                cancelandoId === clave ||
                                !puedeCancelar
                              }
                              title={
                                !puedeCancelar
                                  ? "No tienes permiso para hacer esto."
                                  : "Cancelar reserva"
                              }
                              className="rounded-lg bg-red-600 px-2 py-1.5 text-[10px] font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {cancelandoId === clave
                                ? "Cancelando..."
                                : "Cancelar"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default ReservasTabla;
