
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

  const campoClase =
    "w-full rounded-lg border border-emerald-100 bg-white px-3 py-2 text-sm text-emerald-950 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

  const etiquetaClase =
    "mb-1 block text-sm font-semibold text-emerald-950";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-3 backdrop-blur-sm">
      <form
        onSubmit={onGuardar}
        className="relative w-full max-w-sm space-y-3 overflow-hidden rounded-2xl border border-emerald-100 bg-white p-4 shadow-2xl"
      >
        {/* ENCABEZADO */}
        <div className="relative -mx-4 -mt-4 overflow-hidden bg-emerald-950 px-5 py-4 text-white">
          <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full border-[16px] border-amber-400/10" />

          <div className="relative z-10">
            <span className="mb-2 inline-block rounded-full bg-amber-400/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
              Administración
            </span>

            <h3 className="text-lg font-bold">
              Editar reserva #{reserva.id}
            </h3>

            <p className="mt-1 text-xs text-emerald-100">
              Modifica la información de esta reserva.
            </p>

            <div className="mt-3 h-1 w-12 rounded-full bg-amber-400" />
          </div>
        </div>

        {/* FECHA */}
        {esEvento ? (
          <div>
            <label className={etiquetaClase}>
              Fecha del evento
            </label>

            <input
              type="date"
              value={fechaEvento || ""}
              readOnly
              className={`${campoClase} cursor-not-allowed bg-[#DCE9DF] text-gray-600`}
            />

            <p className="mt-1 text-[11px] text-gray-500">
              La fecha del evento es establecida por el administrador.
            </p>
          </div>
        ) : (
          <div>
            <label className={etiquetaClase}>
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
              className={campoClase}
            />
          </div>
        )}

        {/* PERSONAS */}
        <div>
          <label className={etiquetaClase}>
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
            className={campoClase}
          />
        </div>

        {/* ESTADO */}
        <div>
          <label className={etiquetaClase}>
            Estado
          </label>

          <select
            value={reserva.estado}
            onChange={(event) =>
              onChange("estado", event.target.value)
            }
            className={campoClase}
          >
            <option value="pendiente">Pendiente</option>
            <option value="confirmada">Confirmada</option>
          </select>
        </div>

        {/* BOTONES */}
        <div className="flex justify-end gap-2 border-t border-emerald-100 pt-3">
          <button
            type="button"
            onClick={onCerrar}
            disabled={guardando}
            className="rounded-lg border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-900 transition hover:bg-[#DCE9DF] disabled:opacity-50"
          >
            Cerrar
          </button>

          <button
            type="submit"
            disabled={guardando}
            className="rounded-lg bg-emerald-800 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-950 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {guardando ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ReservaFormulario;
