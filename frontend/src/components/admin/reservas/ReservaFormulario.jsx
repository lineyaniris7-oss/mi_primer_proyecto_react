
function ReservaFormulario({
  reserva,
  onGuardar,
  onCerrar,
  onChange,
  guardando,
}) {
  const esEvento = reserva.tipo === "evento";

  const fechaEvento = esEvento
    ? reserva.fecha_evento
    : reserva.fecha_reserva;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form
        onSubmit={onGuardar}
        className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl"
      >
        <h3 className="text-xl font-bold text-gray-800">
          Editar reserva #{reserva.id}
        </h3>

        {esEvento ? (
          <div>
            <label className="mb-1 block text-sm font-medium">
              Fecha del evento
            </label>

            <input
              type="date"
              value={fechaEvento || ""}
              readOnly
              className="w-full cursor-not-allowed rounded-lg border bg-gray-100 p-3 text-gray-600"
            />

            <p className="mt-1 text-xs text-gray-500">
              La fecha del evento es establecida por el administrador.
            </p>
          </div>
        ) : (
          <div>
            <label className="mb-1 block text-sm font-medium">
              Fecha de reserva
            </label>

            <input
              type="date"
              value={fechaEvento || ""}
              min={new Date().toLocaleDateString("en-CA")}
              onChange={(event) =>
                onChange("fecha_reserva", event.target.value)
              }
              required
              className="w-full rounded-lg border p-3"
            />
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium">
            Cantidad de personas
          </label>

          <input
            type="number"
            min="1"
            value={reserva.personas}
            onChange={(event) =>
              onChange("personas", event.target.value)
            }
            required
            className="w-full rounded-lg border p-3"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Estado
          </label>

          <select
            value={reserva.estado}
            onChange={(event) =>
              onChange("estado", event.target.value)
            }
            className="w-full rounded-lg border p-3"
          >
            <option value="pendiente">Pendiente</option>
            <option value="confirmada">Confirmada</option>
          </select>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCerrar}
            disabled={guardando}
            className="rounded-lg border px-4 py-2"
          >
            Cerrar
          </button>

          <button
            type="submit"
            disabled={guardando}
            className="rounded-lg bg-emerald-700 px-4 py-2 text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {guardando ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ReservaFormulario;
