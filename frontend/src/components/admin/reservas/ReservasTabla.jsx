
import { useState } from "react";

function ReservasTabla({
  reservas,
  cargando,
  onEditar,
  onCancelar,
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
    pendiente: "bg-yellow-100 text-yellow-800",
    confirmada: "bg-green-100 text-green-800",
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
      <p className="py-6 text-center text-gray-500">
        Cargando reservas...
      </p>
    );
  }

  return (
    <div className="space-y-5">
      {/* FILTRO POR TIPO */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-gray-700">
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
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                filtroTipo === opcion.valor
                  ? "bg-emerald-700 text-white"
                  : "border bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              {opcion.texto}
            </button>
          ))}
        </div>
      </div>

      {/* FILTRO POR ESTADO */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-gray-700">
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
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                filtroEstado === opcion.valor
                  ? "bg-gray-800 text-white"
                  : "border bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              {opcion.texto}
            </button>
          ))}
        </div>
      </div>

      {/* TABLA */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        {reservasFiltradas.length === 0 ? (
          <p className="py-8 text-center text-gray-500">
            No hay reservas para estos filtros.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-4">ID</th>
                <th className="p-4">Tipo</th>
                <th className="p-4">Cliente</th>
                <th className="p-4">Servicio / Evento</th>
                <th className="p-4">Fecha</th>
                <th className="p-4">Personas</th>
                <th className="p-4">Estado</th>
                <th className="p-4">Acciones</th>
              </tr>
            </thead>

            <tbody>
              {reservasFiltradas.map((reserva) => {
                const estaCancelada =
                  reserva.estado === "cancelada";

                const clave = `${reserva.tipo}-${reserva.id}`;
                const esEvento = reserva.tipo === "evento";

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
                    className="border-t hover:bg-gray-50"
                  >
                    <td className="p-4">{reserva.id}</td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          esEvento
                            ? "bg-purple-100 text-purple-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {esEvento ? "Evento" : "Servicio"}
                      </span>
                    </td>

                    <td className="p-4">{nombreCliente}</td>

                    <td className="p-4">
                      {nombreServicioEvento}
                    </td>

                    <td className="p-4">
                      {fecha
                        ? new Date(
                            `${fecha}T00:00:00`
                          ).toLocaleDateString("es-CO")
                        : "Sin fecha"}
                    </td>

                    <td className="p-4">
                      {reserva.personas}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          coloresEstado[reserva.estado] ||
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {reserva.estado}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onEditar(reserva)}
                          disabled={estaCancelada}
                          className="rounded-lg bg-blue-600 px-3 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Editar
                        </button>

                        {!estaCancelada && (
                          <button
                            type="button"
                            onClick={() =>
                              manejarCancelacion(reserva)
                            }
                            disabled={cancelandoId === clave}
                            className="rounded-lg bg-red-600 px-3 py-2 text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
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
        )}
      </div>
    </div>
  );
}

export default ReservasTabla;
