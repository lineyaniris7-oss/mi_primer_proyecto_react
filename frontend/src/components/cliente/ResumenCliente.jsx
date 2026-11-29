
import { Link } from "react-router-dom";
import {
  FaMountainSun,
  FaCalendarCheck,
  FaCompass,
} from "react-icons/fa6";

function ResumenCliente({ usuario, onVerReservas }) {
  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-bold text-gray-800">
          ¡Bienvenido, {usuario?.nombre || "visitante"}!
        </h2>

        <p className="mt-2 text-gray-500">
          Desde aquí puedes consultar tus reservas y administrar tu cuenta.
        </p>
      </section>

      <section className="rounded-2xl bg-gradient-to-r from-emerald-900 to-emerald-600 p-7 text-white shadow-lg sm:p-9">
        <div className="flex items-center gap-3">
          <FaMountainSun size={34} className="text-emerald-200" />

          <h3 className="text-2xl font-bold">
            Turismo de Antioquia
          </h3>
        </div>

        <p className="mt-4 max-w-2xl leading-relaxed text-emerald-50">
          Descubre los destinos de Antioquia y disfruta de experiencias
          turísticas inolvidables.
        </p>

        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-emerald-900 no-underline transition hover:bg-emerald-50"
        >
          <FaCompass />
          Explorar el sitio web
        </Link>
      </section>

      <section>
        <h3 className="mb-5 text-lg font-bold text-gray-800">
          Accesos rápidos
        </h3>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <button
            type="button"
            onClick={onVerReservas}
            className="rounded-xl border border-gray-100 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <FaCalendarCheck size={22} />
            </div>

            <h4 className="font-bold text-gray-800">
              Mis reservas
            </h4>

            <p className="mt-2 text-sm text-gray-500">
              Consulta el estado y los detalles de tus reservas.
            </p>
          </button>

          <Link
            to="/"
            className="rounded-xl border border-gray-100 bg-white p-6 text-left no-underline shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <FaCompass size={22} />
            </div>

            <h4 className="font-bold text-gray-800">
              Explorar servicios
            </h4>

            <p className="mt-2 text-sm text-gray-500">
              Conoce las experiencias turísticas disponibles.
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}

export default ResumenCliente;
