import { FaCircleCheck, FaCircleXmark } from "react-icons/fa6";

const InputField = ({
  id,
  label,
  icono: Icono,
  error,
  tocado,
  opciones,
  children,
  ...props
}) => {
  const estado = !tocado ? "pendiente" : error ? "error" : "ok";

  const borde = {
    pendiente: "border-gray-300 focus-within:border-emerald-600",
    error: "border-red-500",
    ok: "border-emerald-500",
  }[estado];

  const claseCampo =
    "w-full px-[0.75rem] py-[0.75rem] outline-none rounded-xl bg-transparent";

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-gray-700 !mb-[0.5rem]"
      >
        {label}
      </label>

      <div
        className={`flex items-center border rounded-xl px-[1rem] bg-white ${borde}`}
      >
        {Icono && <Icono className="text-gray-400 shrink-0" />}

        {opciones ? (
          <select
            id={id}
            aria-invalid={estado === "error"}
            className={claseCampo}
            {...props}
          >
            <option value="">Selecciona...</option>
            {opciones.map((op) => (
              <option key={op.valor} value={op.valor}>
                {op.texto}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={id}
            aria-invalid={estado === "error"}
            className={claseCampo}
            {...props}
          />
        )}

        {children}

        {estado === "ok" && (
          <FaCircleCheck className="text-emerald-500 shrink-0 ml-[0.5rem]" />
        )}
        {estado === "error" && (
          <FaCircleXmark className="text-red-500 shrink-0 ml-[0.5rem]" />
        )}
      </div>

      {estado === "error" && (
        <p className="text-red-600 text-xs !mt-[0.25rem] !mb-0">{error}</p>
      )}
    </div>
  );
};

export default InputField;