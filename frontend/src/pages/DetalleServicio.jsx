
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { obtenerServicioPublicoAPI } from "../services/servicioService";
import { consultarDisponibilidadAPI } from "../services/reservaService";
import { agregarAlCarritoAPI } from "../services/compraService";
import { obtenerSesion } from "../services/authService";

const formatearPrecio = (precio) => {
  const numero = Number(precio);

  if (!Number.isFinite(numero)) return "Precio no disponible";

  return numero.toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });
};

function DetalleServicio() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [servicio, setServicio] = useState(null);
  const [fechaReserva, setFechaReserva] = useState("");
  const [cantidadPersonas, setCantidadPersonas] = useState(1);
  const [disponibilidad, setDisponibilidad] = useState(null);

  const [cargando, setCargando] = useState(true);
  const [consultando, setConsultando] = useState(false);
  const [agregando, setAgregando] = useState(false);
  const [carritoAgregado, setCarritoAgregado] = useState(false);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const fechaActual = new Date();

  const fechaMinima = [
    fechaActual.getFullYear(),
    String(fechaActual.getMonth() + 1).padStart(2, "0"),
    String(fechaActual.getDate()).padStart(2, "0"),
  ].join("-");

  useEffect(() => {
    let activo = true;

    const cargarServicio = async () => {
      try {
        setCargando(true);
        setError("");

        const datos = await obtenerServicioPublicoAPI(id);

        if (activo) setServicio(datos);
      } catch (err) {
        if (activo) {
          setError(err.message || "No fue posible cargar el servicio.");
        }
      } finally {
        if (activo) setCargando(false);
      }
    };

    cargarServicio();

    return () => {
      activo = false;
    };
  }, [id]);

  useEffect(() => {
    if (!fechaReserva || fechaReserva < fechaMinima) {
      setDisponibilidad(null);
      setConsultando(false);
      return;
    }

    let activo = true;

    const consultarDisponibilidad = async () => {
      try {
        setConsultando(true);
        setError("");
        setDisponibilidad(null);

        const datos = await consultarDisponibilidadAPI(fechaReserva);

        if (activo) setDisponibilidad(datos);
      } catch (err) {
        if (activo) {
          setError(
            err.message || "No fue posible consultar los cupos disponibles."
          );
        }
      } finally {
        if (activo) setConsultando(false);
      }
    };

    consultarDisponibilidad();

    return () => {
      activo = false;
    };
  }, [fechaReserva, fechaMinima]);

  const cuposDisponibles = Number(
    disponibilidad?.cupos_disponibles ?? 0
  );

  const personasSeleccionadas = Math.max(
    Number(cantidadPersonas) || 0,
    0
  );

  const cuposRestantesEstimados = Math.max(
    cuposDisponibles - personasSeleccionadas,
    0
  );

  const cantidadValida =
    Number.isInteger(personasSeleccionadas) &&
    personasSeleccionadas >= 1 &&
    personasSeleccionadas <= cuposDisponibles;

  const manejarAgregarAlCarrito = async () => {
    setError("");
    setMensaje("");
    setCarritoAgregado(false);

    if (!obtenerSesion()?.access_token) {
      setMensaje(
        "Para agregar esta experiencia al carrito necesitas iniciar sesión con una cuenta de cliente."
      );
      return;
    }

    if (!fechaReserva) {
      setError("Selecciona la fecha en la que deseas disfrutar el servicio.");
      return;
    }

    if (fechaReserva < fechaMinima) {
      setError("No puedes seleccionar una fecha pasada.");
      return;
    }

    if (consultando || !disponibilidad) {
      setError("Espera a que se consulte la disponibilidad.");
      return;
    }

    if (!cantidadValida) {
      setError(
        "Selecciona una cantidad válida de personas según los cupos disponibles."
      );
      return;
    }

    try {
      setAgregando(true);

      await agregarAlCarritoAPI({
        tipo_experiencia: "servicio",
        experiencia_id: servicio.id,
        fecha_reserva: fechaReserva,
        personas: personasSeleccionadas,
      });

      setCarritoAgregado(true);
    } catch (err) {
      setError(
        err.message || "No fue posible agregar el servicio al carrito."
      );
    } finally {
      setAgregando(false);
    }
  };

  const irAlCarrito = () => {
    navigate("/cliente", {
      state: { seccion: "Carrito" },
    });
  };

  if (cargando) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#F5F8F5] px-5">
        <div className="rounded-3xl bg-white p-12 text-center shadow-sm">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-700" />
          <p className="mt-5 font-medium text-emerald-900">
            Cargando servicio...
          </p>
        </div>
      </main>
    );
  }

  if (error && !servicio) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center bg-[#F5F8F5] px-6 text-center">
        <div className="rounded-3xl bg-white p-10 shadow-sm">
          <p className="font-medium text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => navigate("/servicios")}
            className="mt-6 rounded-xl bg-emerald-900 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700"
          >
            Volver a servicios
          </button>
        </div>
      </main>
    );
  }

  if (!servicio) return null;

  return (
    <main className="w-full overflow-hidden bg-[#F5F8F5]">
      {/* HERO */}
      <section className="relative overflow-hidden bg-emerald-950 px-6 py-14 text-center text-white md:py-16">
        <div className="relative z-10 mx-auto max-w-4xl">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-amber-400">
            Descubre Colombia
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">
            Descubre cada detalle
          </h1>

          <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-emerald-100">
            Conoce todo sobre este servicio y prepárate para disfrutar
            de una experiencia única en Colombia.
          </p>

          <p className="mt-6 text-lg font-semibold italic text-amber-400">
            Un país. Mil maravillas. Infinitas historias.
          </p>
        </div>

        <div className="absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-emerald-800/40 blur-2xl" />
        <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-amber-400/10 blur-2xl" />
      </section>

      {/* CONTENIDO */}
      <section className="px-5 py-10 md:px-8 md:py-14">
        <div className="mx-auto max-w-7xl">
          <button
            type="button"
            onClick={() => navigate("/servicios")}
            className="mb-8 inline-flex items-center gap-2 font-semibold text-emerald-800 transition hover:text-amber-600"
          >
            <span className="text-xl">←</span>
            Volver a servicios
          </button>

          <div className="grid items-start gap-8 lg:grid-cols-[1.5fr_0.9fr]">
            {/* INFORMACIÓN DEL SERVICIO */}
            <div className="min-w-0 space-y-7">
              <article className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm">
                <div className="relative aspect-[16/7] w-full overflow-hidden bg-[#DCE9DF]">
                  {servicio.imagen ? (
                    <img
                      src={servicio.imagen}
                      alt={servicio.nombre}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <span className="text-6xl">🌄</span>
                    </div>
                  )}
                </div>

                <div className="p-6 md:p-8">
                  <span className="inline-flex rounded-full bg-[#DCE9DF] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-900">
                    Azyra Colombia
                  </span>

                  <h2 className="mt-4 break-words text-2xl font-extrabold leading-snug text-emerald-950 md:text-3xl">
                    {servicio.nombre}
                  </h2>

                  <p className="mt-4 whitespace-pre-line leading-7 text-gray-600">
                    {servicio.descripcion ||
                      "Descubre esta experiencia turística en Colombia."}
                  </p>
                </div>
              </article>

              {/* PRECIO Y DURACIÓN */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCE9DF] text-xl">
                      💰
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Precio
                      </p>
                      <p className="mt-1 text-xl font-extrabold text-emerald-700">
                        {formatearPrecio(servicio.precio)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCE9DF] text-xl">
                      ⏱️
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Duración
                      </p>
                      <p className="mt-1 font-bold text-emerald-950">
                        {servicio.duracion || "Por confirmar"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* PANEL DE COMPRA */}
            <aside className="h-fit overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm lg:sticky lg:top-24">
              <div className="bg-emerald-950 p-6 text-white">
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
                  Azyra Colombia
                </p>

                <h2 className="mt-2 text-2xl font-extrabold">
                  Agrega tu experiencia
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-emerald-100">
                  Elige cuándo quieres disfrutarla y cuántas personas
                  asistirán. Después podrás continuar con tu compra desde
                  el carrito.
                </p>
              </div>

              <div className="space-y-5 p-6">
                {/* FECHA */}
                <div>
                  <label
                    htmlFor="fecha-servicio"
                    className="mb-2 block text-sm font-semibold text-emerald-950"
                  >
                    ¿Qué día quieres disfrutarlo?
                  </label>

                  <input
                    id="fecha-servicio"
                    type="date"
                    min={fechaMinima}
                    value={fechaReserva}
                    onChange={(e) => {
                      setFechaReserva(e.target.value);
                      setMensaje("");
                      setError("");
                      setCarritoAgregado(false);
                    }}
                    className="w-full rounded-xl border border-emerald-100 bg-[#FAFCFA] px-4 py-3 text-gray-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    required
                  />
                </div>

                {/* DISPONIBILIDAD */}
                {fechaReserva && (
                  <div className="space-y-4 rounded-2xl bg-[#F5F8F5] p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                      Disponibilidad
                    </p>

                    {consultando ? (
                      <div className="flex items-center gap-3 py-2">
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-200 border-t-emerald-700" />
                        <p className="text-sm text-gray-600">
                          Consultando cupos...
                        </p>
                      </div>
                    ) : disponibilidad ? (
                      <>
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm text-gray-600">
                            Cupos disponibles
                          </p>
                          <strong className="text-lg text-emerald-950">
                            {cuposDisponibles}
                          </strong>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm text-gray-600">
                            Personas seleccionadas
                          </p>
                          <strong className="text-emerald-950">
                            {personasSeleccionadas}
                          </strong>
                        </div>

                        <div className="flex items-center justify-between gap-3 border-t border-emerald-200 pt-4">
                          <p className="max-w-[170px] text-sm font-semibold text-emerald-900">
                            Cupos restantes estimados
                          </p>
                          <strong className="text-2xl text-emerald-800">
                            {cuposRestantesEstimados}
                          </strong>
                        </div>

                        {cuposDisponibles <= 0 && (
                          <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
                            No hay cupos disponibles para esta fecha.
                          </p>
                        )}

                        {personasSeleccionadas > cuposDisponibles && (
                          <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                            No hay suficientes cupos para esa cantidad
                            de personas.
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-gray-600">
                        No hay información de disponibilidad todavía.
                      </p>
                    )}
                  </div>
                )}

                {/* PERSONAS */}
                <div>
                  <label
                    htmlFor="cantidad-personas"
                    className="mb-2 block text-sm font-semibold text-emerald-950"
                  >
                    Cantidad de personas
                  </label>

                  <input
                    id="cantidad-personas"
                    type="number"
                    min="1"
                    step="1"
                    value={cantidadPersonas}
                    onChange={(e) => {
                      setCantidadPersonas(e.target.value);
                      setMensaje("");
                      setError("");
                      setCarritoAgregado(false);
                    }}
                    className="w-full rounded-xl border border-emerald-100 bg-[#FAFCFA] px-4 py-3 text-gray-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    required
                  />
                </div>

                {/* ERROR */}
                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                  >
                    {error}
                  </p>
                )}

                {/* INICIAR SESIÓN */}
                {mensaje && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                    <p>{mensaje}</p>

                    <div className="mt-4 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => navigate("/login")}
                        className="rounded-xl bg-emerald-900 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-700"
                      >
                        Iniciar sesión
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          navigate("/login", {
                            state: { abrirRegistro: true },
                          })
                        }
                        className="rounded-xl border border-emerald-800 px-4 py-2.5 font-semibold text-emerald-900 transition hover:bg-[#DCE9DF]"
                      >
                        Registrarme
                      </button>
                    </div>
                  </div>
                )}

                {/* CONFIRMACIÓN */}
                {carritoAgregado && (
                  <div
                    role="status"
                    className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
                  >
                    <p className="font-bold">
                      ¡Experiencia agregada al carrito!
                    </p>
                    <p className="mt-1">
                      Ya puedes continuar explorando o revisar tu carrito
                      para finalizar la compra.
                    </p>

                    <button
                      type="button"
                      onClick={irAlCarrito}
                      className="mt-3 w-full rounded-lg bg-emerald-900 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-800"
                    >
                      Ir al carrito
                    </button>
                  </div>
                )}

                {/* ÚNICA ACCIÓN */}
                <button
                  type="button"
                  onClick={manejarAgregarAlCarrito}
                  disabled={
                    agregando ||
                    consultando ||
                    !fechaReserva ||
                    !disponibilidad ||
                    !cantidadValida
                  }
                  className="w-full rounded-xl bg-emerald-900 px-5 py-3.5 font-bold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {agregando
                    ? "Agregando al carrito..."
                    : consultando
                      ? "Consultando disponibilidad..."
                      : "Agregar al carrito"}
                </button>

                <p className="text-center text-xs leading-relaxed text-gray-500">
                  Tu experiencia quedará en el carrito. La reserva se
                  confirmará después de completar el pago.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}

export default DetalleServicio;
