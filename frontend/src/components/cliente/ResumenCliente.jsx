
import { Link } from "react-router-dom";

function Icono({ nombre, size = 22, className = "" }) {
  const iconos = {
    destino: (
      <>
        <path d="m3 20 6-16 6 16" />
        <path d="m9 12 3-3 3 3" />
        <path d="M15 20h6" />
        <path d="M5 15h8" />
      </>
    ),
    calendario: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
        <path d="m9 16 2 2 4-4" />
      </>
    ),
    explorar: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="m16.2 7.8-2.7 5.7-5.7 2.7 2.7-5.7 5.7-2.7Z" />
      </>
    ),
    flecha: (
      <>
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {iconos[nombre]}
    </svg>
  );
}

function ResumenCliente({ usuario, onVerReservas }) {
  const nombre = usuario?.nombre || "viajero";

  return (
    <div className="space-y-7 pb-8">
      {/* Bienvenida */}
      <section className="flex flex-col gap-2">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
          Mi espacio Azyra
        </span>

        <h2 className="text-2xl font-bold text-gray-800 sm:text-3xl">
          ¡Bienvenido, {nombre}!
        </h2>

        <p className="max-w-2xl text-sm leading-relaxed text-gray-500 sm:text-base">
          Tu próxima aventura comienza aquí. Consulta tus reservas,
          descubre nuevos destinos y administra tu cuenta.
        </p>
      </section>

      {/* Portada */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 p-7 text-white shadow-lg sm:p-9">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-24 h-52 w-52 rounded-full bg-amber-400/10 blur-2xl" />

        <div className="relative z-10 flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-200">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
              Turismo para descubrir
            </span>

            <h3 className="mt-5 text-3xl font-extrabold leading-tight sm:text-4xl">
              Explora Colombia,
              <span className="block text-amber-300">
                vive cada destino.
              </span>
            </h3>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-emerald-50 sm:text-base">
              Con Azyra puedes descubrir lugares increíbles, conocer
              experiencias y organizar tus próximas aventuras por Colombia.
            </p>

            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-3 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-950 no-underline shadow-sm transition hover:-translate-y-0.5 hover:bg-amber-50"
            >
              <Icono nombre="explorar" size={19} />
              Explorar el sitio web
              <Icono nombre="flecha" size={17} />
            </Link>
          </div>

          <div className="relative hidden h-36 w-36 shrink-0 items-center justify-center rounded-[32px] border border-amber-200/20 bg-white/10 text-amber-300 shadow-inner sm:flex">
            <Icono nombre="destino" size={76} />
            <div className="absolute -bottom-3 -right-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400 text-emerald-950 shadow-lg">
              <Icono nombre="explorar" size={25} />
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5 text-xs text-emerald-100">
          <span className="font-semibold tracking-wide">
            AZYRA COLOMBIA
          </span>
          <span>Descubre. Explora. Disfruta.</span>
        </div>
      </section>

      {/* Accesos rápidos */}
      <section>
        <div className="mb-5">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
            Tu cuenta
          </span>

          <h3 className="mt-1 text-xl font-bold text-gray-800">
            Accesos rápidos
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Continúa organizando tus experiencias.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Mis reservas */}
          <button
            type="button"
            onClick={onVerReservas}
            className="group rounded-[24px] border border-gray-200 bg-white p-6 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-md sm:p-7"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCE9DF] text-emerald-800 transition group-hover:bg-emerald-900 group-hover:text-white">
                <Icono nombre="calendario" size={27} />
              </div>

              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-50 text-gray-400 transition group-hover:bg-amber-100 group-hover:text-amber-700">
                <Icono nombre="flecha" size={18} />
              </span>
            </div>

            <h4 className="mt-5 text-lg font-bold text-gray-800">
              Mis reservas
            </h4>

            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Consulta el estado, las fechas y los detalles de tus
              reservas de servicios y eventos.
            </p>

            <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-800">
              Consultar reservas
              <Icono nombre="flecha" size={16} />
            </span>
          </button>

          {/* Explorar servicios */}
          <Link
            to="/"
            className="group rounded-[24px] border border-gray-200 bg-white p-6 text-left no-underline shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-md sm:p-7"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCE9DF] text-emerald-800 transition group-hover:bg-emerald-900 group-hover:text-white">
                <Icono nombre="explorar" size={27} />
              </div>

              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-50 text-gray-400 transition group-hover:bg-amber-100 group-hover:text-amber-700">
                <Icono nombre="flecha" size={18} />
              </span>
            </div>

            <h4 className="mt-5 text-lg font-bold text-gray-800">
              Explorar servicios
            </h4>

            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Encuentra experiencias turísticas, conoce nuevos destinos
              y descubre todo lo que Colombia tiene para ofrecer.
            </p>

            <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-800">
              Descubrir experiencias
              <Icono nombre="flecha" size={16} />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}

export default ResumenCliente;
