
import { Link } from "react-router-dom";
import logoAzyra from "../../assets/images/azyra2.png";

const PASOS = ["Carrito", "Revisión", "Pago"];

function CheckoutHeader({ activeStep = 1, paymentCompleted = false }) {
  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100/80 bg-white/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">

        {/* Logo y regreso */}
        <div className="flex items-center justify-between">
          <Link
            to="/cliente"
            state={{ seccion: "Carrito" }}
            aria-label="Volver al carrito de Azyra"
            className="inline-flex items-center rounded-xl transition duration-200 hover:opacity-80"
          >
            <img
              src={logoAzyra}
              alt="Azyra Colombia"
              className="h-12 w-36 object-contain"
            />
          </Link>

          <Link
            to="/cliente"
            state={{ seccion: "Carrito" }}
            className="rounded-full border border-emerald-100 px-4 py-2 text-xs font-semibold text-emerald-800 transition hover:border-emerald-300 hover:bg-emerald-50 md:hidden"
          >
            ← Volver
          </Link>
        </div>

        {/* Progreso de compra */}
        <nav
          aria-label="Progreso de compra"
          className="flex items-center justify-center"
        >
          {PASOS.map((paso, indice) => {
            const numeroPaso = indice + 1;

            const completado =
              numeroPaso < activeStep ||
              (numeroPaso === 3 && paymentCompleted);

            const activo = numeroPaso === activeStep && !completado;

            return (
              <div key={paso} className="flex items-center">
                <div
                  aria-current={activo ? "step" : undefined}
                  className="flex flex-col items-center gap-1.5 sm:flex-row sm:gap-2.5"
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
                      completado
                        ? "bg-emerald-700 text-white shadow-sm"
                        : activo
                          ? "bg-emerald-900 text-white shadow-md ring-4 ring-emerald-100"
                          : "border border-gray-200 bg-gray-50 text-gray-400"
                    }`}
                  >
                    {completado ? "✓" : numeroPaso}
                  </span>

                  <span
                    className={`text-[11px] font-semibold sm:text-sm ${
                      completado
                        ? "text-emerald-700"
                        : activo
                          ? "text-emerald-950"
                          : "text-gray-400"
                    }`}
                  >
                    {paso}
                  </span>
                </div>

                {indice < PASOS.length - 1 && (
                  <span
                    className={`mx-3 mb-5 h-0.5 w-8 rounded-full transition-colors duration-300 sm:mx-4 sm:mb-0 sm:w-12 ${
                      completado ? "bg-emerald-600" : "bg-gray-200"
                    }`}
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </nav>

        {/* Regreso en escritorio */}
        <Link
          to="/cliente"
          state={{ seccion: "Carrito" }}
          className="hidden items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 md:inline-flex"
        >
          <span aria-hidden="true">←</span>
          Volver al carrito
        </Link>
      </div>
    </header>
  );
}

export default CheckoutHeader;
