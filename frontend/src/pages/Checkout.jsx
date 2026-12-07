
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaCheckCircle,
  FaEnvelope,
  FaIdCard,
  FaLock,
  FaMapMarkerAlt,
  FaShoppingBag,
  FaUsers,
  FaUser,
  FaPhone,
} from "react-icons/fa";

import { obtenerUsuarioActualAPI } from "../services/authService";
import CheckoutHeader from "../components/checkout/CheckoutHeader";
import {
  agregarCatalogoCarrito,
  consultarCarritoAPI,
  iniciarCheckoutAPI,
} from "../services/compraService";

const formatearPrecio = (valor) =>
  Number(valor || 0).toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });

const formatearFecha = (fecha) => {
  if (!fecha) return "Fecha por confirmar";

  const fechaValida = new Date(`${fecha}T00:00:00`);

  if (Number.isNaN(fechaValida.getTime())) {
    return "Fecha por confirmar";
  }

  return fechaValida.toLocaleDateString("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const nombresTiposDocumento = {
  CC: "Cédula de ciudadanía",
  TI: "Tarjeta de identidad",
  CE: "Cédula de extranjería",
};

function Checkout() {
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState(null);
  const [carrito, setCarrito] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [iniciando, setIniciando] = useState(false);
  const [error, setError] = useState("");
  const [errorCatalogo, setErrorCatalogo] = useState("");

  useEffect(() => {
    let activo = true;

    const cargarCheckout = async () => {
      try {
        setCargando(true);
        setError("");

        const [datosUsuario, datosCarrito] = await Promise.all([
          obtenerUsuarioActualAPI(),
          consultarCarritoAPI(),
        ]);

        if (!activo) return;

        setUsuario(datosUsuario);
        setCarrito(datosCarrito);

        try {
          const detalles = await agregarCatalogoCarrito(
            datosCarrito.detalles || []
          );

          if (activo) {
            setCarrito((actual) => ({ ...actual, detalles }));
          }
        } catch {
          if (activo) {
            setErrorCatalogo(
              "No se pudieron cargar algunas imágenes o descripciones. Los importes continúan siendo los informados por el servidor."
            );
          }
        }
      } catch (err) {
        if (activo) {
          setError(err.message || "No fue posible preparar el checkout.");
        }
      } finally {
        if (activo) setCargando(false);
      }
    };

    cargarCheckout();

    return () => {
      activo = false;
    };
  }, []);

  const confirmarCheckout = async () => {
    setError("");
    setIniciando(true);

    try {
      const resultado = await iniciarCheckoutAPI();

      if (!resultado?.pedido_id) {
        throw new Error(
          "El servidor no devolvió el identificador del pedido."
        );
      }

      sessionStorage.setItem(
        "azyraCheckoutIniciado",
        String(resultado.pedido_id)
      );

      navigate(`/azyra-pay/${resultado.pedido_id}`, {
        state: { checkoutIniciado: true },
      });
    } catch (err) {
      setError(
        err.message ||
          "No fue posible iniciar el checkout. No se ha habilitado el pago."
      );
    } finally {
      setIniciando(false);
    }
  };

  if (cargando) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F8F5] px-5">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-800" />
          </div>

          <h2 className="mt-5 text-lg font-bold text-emerald-950">
            Preparando tu compra
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Estamos revisando tus datos y experiencias...
          </p>
        </div>
      </main>
    );
  }

  const detalles = carrito?.detalles || [];

  const nombre = usuario?.nombre || "No registrado";
  const apellido = usuario?.apellido || "No registrado";
  const correo = usuario?.correo || "No registrado";
  const telefono = usuario?.telefono || "No registrado";
  const direccion = usuario?.direccion || "No registrada";

  const tipoDocumento = usuario?.tipo_documento
    ? nombresTiposDocumento[usuario.tipo_documento] ||
      usuario.tipo_documento
    : "No registrado";

  const numeroDocumento =
    usuario?.numero_documento || "No registrado";

  const cantidadPersonas = detalles.reduce(
    (total, detalle) => total + Number(detalle.personas || 0),
    0
  );

  const subtotalCompra = detalles.reduce(
    (total, detalle) => total + Number(detalle.subtotal || 0),
    0
  );

  const totalCompra = Number(carrito?.total ?? subtotalCompra);

  const costosAdicionales = Math.max(
    totalCompra - subtotalCompra,
    0
  );

  return (
    <main className="min-h-screen bg-[#F5F8F5]">
      <CheckoutHeader activeStep={2} />

      <div className="mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8">
        {/* Encabezado */}
        <section className="mb-8">
          <Link
            to="/cliente"
            state={{ seccion: "Carrito" }}
            className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 transition hover:text-emerald-950"
          >
            <FaArrowLeft size={12} />
            Volver al carrito
          </Link>

          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-amber-600">
            AZYRA COLOMBIA
          </p>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-emerald-950 sm:text-4xl">
            Revisar compra
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
            ¡Ya casi terminas! Verifica tus datos, las experiencias
            seleccionadas y el valor de tu pedido antes de continuar
            con el proceso de pago.
          </p>
        </section>

        {/* Mensajes */}
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span className="text-lg">⚠️</span>
            <p>{error}</p>
          </div>
        )}

        {errorCatalogo && (
          <div
            role="status"
            className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
          >
            <span className="text-lg">ℹ️</span>
            <p>{errorCatalogo}</p>
          </div>
        )}

        {/* Carrito vacío */}
        {!detalles.length ? (
          <section className="rounded-3xl border border-emerald-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-4xl">
              🧭
            </div>

            <h2 className="mt-5 text-2xl font-extrabold text-emerald-950">
              No hay experiencias para revisar
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              Tu carrito está vacío. Explora nuestros servicios y eventos
              para encontrar tu próxima aventura.
            </p>

            <Link
              to="/servicios"
              className="mt-7 inline-flex items-center justify-center rounded-xl bg-emerald-950 px-6 py-3 font-bold text-white transition hover:bg-emerald-800"
            >
              Explorar experiencias
            </Link>
          </section>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_370px]">
            {/* Columna principal */}
            <div className="space-y-5">
              {/* Datos del cliente */}
              <section className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm">
                <div className="flex items-center gap-3 border-b border-emerald-50 px-5 py-4 sm:px-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                    <FaUser size={16} />
                  </div>

                  <div>
                    <h2 className="text-lg font-extrabold text-emerald-950">
                      Datos del cliente
                    </h2>
                    <p className="text-xs text-gray-500">
                      Información registrada en tu cuenta
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-x-6 gap-y-4 p-5 sm:grid-cols-2 sm:p-6">
                  {/* Nombre */}
                  <div className="flex min-w-0 items-start gap-3">
                    <FaUser className="mt-1 shrink-0 text-emerald-700" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                        Nombre
                      </p>
                      <p className="mt-0.5 break-words text-sm font-bold text-emerald-950">
                        {nombre}
                      </p>
                    </div>
                  </div>

                  {/* Apellido */}
                  <div className="flex min-w-0 items-start gap-3">
                    <FaUser className="mt-1 shrink-0 text-emerald-700" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                        Apellido
                      </p>
                      <p className="mt-0.5 break-words text-sm font-bold text-emerald-950">
                        {apellido}
                      </p>
                    </div>
                  </div>

                  {/* Tipo de documento */}
                  <div className="flex min-w-0 items-start gap-3">
                    <FaIdCard className="mt-1 shrink-0 text-emerald-700" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                        Tipo de documento
                      </p>
                      <p className="mt-0.5 break-words text-sm font-bold text-emerald-950">
                        {tipoDocumento}
                      </p>
                    </div>
                  </div>

                  {/* Número de documento */}
                  <div className="flex min-w-0 items-start gap-3">
                    <FaIdCard className="mt-1 shrink-0 text-emerald-700" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                        Número de documento
                      </p>
                      <p className="mt-0.5 break-words text-sm font-bold text-emerald-950">
                        {numeroDocumento}
                      </p>
                    </div>
                  </div>

                  {/* Correo */}
                  <div className="flex min-w-0 items-start gap-3">
                    <FaEnvelope className="mt-1 shrink-0 text-emerald-700" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                        Correo electrónico
                      </p>
                      <p className="mt-0.5 break-all text-sm font-bold text-emerald-950">
                        {correo}
                      </p>
                    </div>
                  </div>

                  {/* Teléfono */}
                  <div className="flex min-w-0 items-start gap-3">
                    <FaPhone className="mt-1 shrink-0 text-emerald-700" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                        Número de contacto
                      </p>
                      <p className="mt-0.5 break-words text-sm font-bold text-emerald-950">
                        {telefono}
                      </p>
                    </div>
                  </div>

                  {/* Dirección */}
                  <div className="flex min-w-0 items-start gap-3 sm:col-span-2">
                    <FaMapMarkerAlt className="mt-1 shrink-0 text-emerald-700" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                        Dirección
                      </p>
                      <p className="mt-0.5 break-words text-sm font-bold text-emerald-950">
                        {direccion}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Experiencias seleccionadas */}
              <section className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm">
                <div className="flex items-center justify-between gap-3 border-b border-emerald-50 px-5 py-4 sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                      <FaShoppingBag size={16} />
                    </div>

                    <div>
                      <h2 className="text-lg font-extrabold text-emerald-950">
                        Experiencias seleccionadas
                      </h2>
                      <p className="text-xs text-gray-500">
                        Detalles de tu pedido
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
                    {detalles.length}{" "}
                    {detalles.length === 1 ? "experiencia" : "experiencias"}
                  </span>
                </div>

                <div className="divide-y divide-gray-100 px-4 sm:px-5">
                  {detalles.map((detalle) => (
                    <article
                      key={detalle.id}
                      className="flex items-center gap-3 py-3"
                    >
                      {/* Imagen compacta */}
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#DCE9DF] sm:h-24 sm:w-24">
                        {detalle.imagen ? (
                          <img
                            src={detalle.imagen}
                            alt={detalle.nombre_experiencia}
                            loading="lazy"
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-3xl">
                            🌄
                          </div>
                        )}
                      </div>

                      {/* Información */}
                      <div className="min-w-0 flex-1">
                        <p className="text-[9px] font-extrabold uppercase tracking-wider text-emerald-700">
                          {detalle.tipo_experiencia || "Experiencia"}
                        </p>

                        <h3 className="mt-0.5 line-clamp-2 text-sm font-extrabold leading-snug text-emerald-950">
                          {detalle.nombre_experiencia}
                        </h3>

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-500">
                          <span className="flex items-center gap-1">
                            <FaCalendarAlt className="text-emerald-700" />
                            {formatearFecha(detalle.fecha_reserva)}
                          </span>

                          <span className="flex items-center gap-1">
                            <FaUsers className="text-emerald-700" />
                            {detalle.personas}{" "}
                            {Number(detalle.personas) === 1
                              ? "persona"
                              : "personas"}
                          </span>
                        </div>

                        <p className="mt-2 text-sm font-extrabold text-emerald-900">
                          {formatearPrecio(detalle.subtotal)}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </div>

            {/* Resumen de compra */}
            <aside className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm lg:sticky lg:top-24">
              <div className="bg-emerald-950 px-6 py-6">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-200">
                  Azyra Colombia
                </p>

                <h2 className="mt-2 text-xl font-extrabold text-white">
                  Resumen de compra
                </h2>

                <p className="mt-1 text-sm text-emerald-100/75">
                  Revisa los valores de tu pedido.
                </p>
              </div>

              <div className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      Experiencias seleccionadas
                    </span>
                    <span className="font-bold text-emerald-950">
                      {detalles.length}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      Cantidad de personas
                    </span>
                    <span className="font-bold text-emerald-950">
                      {cantidadPersonas}
                    </span>
                  </div>
                </div>

                <div className="my-6 border-t border-dashed border-emerald-200" />

                {/* Desglose de valores */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-gray-500">Subtotal</span>
                    <span className="font-semibold text-emerald-950">
                      {formatearPrecio(subtotalCompra)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-gray-500">
                      Costos adicionales
                    </span>
                    <span className="font-semibold text-emerald-950">
                      {costosAdicionales > 0
                        ? formatearPrecio(costosAdicionales)
                        : "Sin costos adicionales"}
                    </span>
                  </div>
                </div>

                <div className="my-6 border-t border-dashed border-emerald-200" />

                <div className="rounded-2xl bg-emerald-50 p-4">
                  <p className="text-xs font-semibold text-emerald-700">
                    Valor total de la compra
                  </p>

                  <p className="mt-2 text-3xl font-extrabold tracking-tight text-emerald-950">
                    {formatearPrecio(totalCompra)}
                  </p>

                  <p className="mt-1 text-[11px] text-emerald-700">
                    Valor expresado en pesos colombianos (COP)
                  </p>
                </div>

                <div className="mt-5 flex items-start gap-3">
                  <FaCheckCircle className="mt-0.5 shrink-0 text-emerald-700" />
                  <p className="text-xs leading-5 text-gray-500">
                    El servidor verificará nuevamente los precios y la
                    disponibilidad al iniciar el checkout.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={confirmarCheckout}
                  disabled={!detalles.length || iniciando}
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-950 px-5 py-4 text-sm font-extrabold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {iniciando ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/50 border-t-white" />
                      Validando disponibilidad...
                    </>
                  ) : (
                    <>
                      <FaLock />
                      Confirmar y continuar al pago
                    </>
                  )}
                </button>

                <Link
                  to="/cliente"
                  state={{ seccion: "Carrito" }}
                  className="mt-5 block text-center text-sm font-semibold text-emerald-800 transition hover:text-emerald-950"
                >
                  Volver a modificar mi carrito
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

export default Checkout;
