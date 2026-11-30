
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { obtenerEventoPublicoAPI } from "../services/eventoService";

import {
  consultarDisponibilidadEventoAPI,
  crearReservaEventoAPI,
} from "../services/reservaEventoService";

const formatearPrecio = (precio) =>
  Number(precio).toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });

function DetalleEvento() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [evento, setEvento] = useState(null);
  const [disponibilidad, setDisponibilidad] = useState(null);
  const [personas, setPersonas] = useState(1);

  const [cargando, setCargando] = useState(true);
  const [consultando, setConsultando] = useState(false);
  const [reservando, setReservando] = useState(false);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    let activo = true;

    const cargarEvento = async () => {
      try {
        setCargando(true);
        setError("");

        const [datos, cupos] = await Promise.all([
          obtenerEventoPublicoAPI(id),
          consultarDisponibilidadEventoAPI(id),
        ]);

        if (activo) {
          setEvento(datos);
          setDisponibilidad(cupos);
        }
      } catch (err) {
        if (activo) {
          setError(err.message || "No fue posible cargar el evento.");
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    cargarEvento();

    return () => {
      activo = false;
    };
  }, [id]);

  const cuposDisponibles = Number(
    disponibilidad?.cupos_disponibles ?? 0
  );

  const personasSeleccionadas = Math.max(
    Number(personas) || 0,
    0
  );

  const cuposRestantesEstimados = Math.max(
    cuposDisponibles - personasSeleccionadas,
    0
  );

  const agotado =
    disponibilidad?.agotado ||
    cuposDisponibles <= 0;

  const cantidadValida =
    Number.isInteger(personasSeleccionadas) &&
    personasSeleccionadas >= 1 &&
    personasSeleccionadas <= cuposDisponibles;

  const manejarReserva = async (e) => {
    e.preventDefault();

    setError("");
    setMensaje("");

    if (
      !Number.isInteger(personasSeleccionadas) ||
      personasSeleccionadas < 1
    ) {
      setError("Debes seleccionar al menos una persona.");
      return;
    }

    if (!disponibilidad) {
      setError("No se pudo consultar la disponibilidad del evento.");
      return;
    }

    if (agotado) {
      setError("Este evento ya no tiene cupos disponibles.");
      return;
    }

    if (personasSeleccionadas > cuposDisponibles) {
      setError("No hay suficientes cupos para esa cantidad de personas.");
      return;
    }

    const datosReserva = {
      evento_id: evento.id,
      personas: personasSeleccionadas,
    };

    const sesion =
      localStorage.getItem("sesion") ||
      sessionStorage.getItem("sesion");

    let token = null;

    if (sesion) {
      try {
        const datosSesion = JSON.parse(sesion);
        token = datosSesion.access_token || datosSesion.token;
      } catch {
        token = null;
      }
    }

    if (!token) {
      sessionStorage.setItem(
        "reservaEventoPendiente",
        JSON.stringify(datosReserva)
      );

      setMensaje(
        "Para completar tu reserva debes iniciar sesión o registrarte como cliente."
      );
      return;
    }

    try {
      setReservando(true);

      await crearReservaEventoAPI(datosReserva);

      navigate("/cliente", {
        state: { abrirMisReservas: true },
      });
    } catch (err) {
      setError(err.message || "No fue posible crear la reserva.");

      try {
        const cuposActualizados =
          await consultarDisponibilidadEventoAPI(id);

        setDisponibilidad(cuposActualizados);
      } catch {
        // Se conserva el mensaje original del error.
      }
    } finally {
      setReservando(false);
    }
  };

  if (cargando) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#F5F8F5] px-5">
        <div className="rounded-3xl bg-white p-12 text-center shadow-sm">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-700" />

          <p className="mt-5 font-medium text-emerald-900">
            Cargando evento...
          </p>
        </div>
      </main>
    );
  }

  if (error && !evento) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center bg-[#F5F8F5] px-6 text-center">
        <div className="rounded-3xl bg-white p-10 shadow-sm">
          <p className="font-medium text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => navigate("/eventos")}
            className="mt-6 rounded-xl bg-emerald-900 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700"
          >
            Volver a eventos
          </button>
        </div>
      </main>
    );
  }

  if (!evento) return null;

  const imagenEvento =
    evento.imagenes?.[0]?.url ||
    evento.imagenes?.[0] ||
    evento.imagen ||
    null;

  const fechaEvento = evento.fecha
    ? new Date(`${evento.fecha}T00:00:00`).toLocaleDateString("es-CO", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Fecha por confirmar";

  return (
    <main className="w-full overflow-hidden bg-[#F5F8F5]">

      {/* HERO */}
      <section className="relative overflow-hidden bg-emerald-950 px-6 py-14 text-center text-white md:py-16">
        <div className="relative z-10 mx-auto max-w-4xl">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-amber-400">
            Vive nuevas experiencias
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">
            Descubre cada detalle
          </h1>

          <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-emerald-100">
            Conoce todo sobre esta experiencia y prepárate para disfrutar
            de Colombia.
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

          {/* VOLVER */}
          <button
            type="button"
            onClick={() => navigate("/eventos")}
            className="mb-8 inline-flex items-center gap-2 font-semibold text-emerald-800 transition hover:text-amber-600"
          >
            <span className="text-xl">←</span>
            Volver a eventos
          </button>

          <div className="grid items-start gap-8 lg:grid-cols-[1.5fr_0.9fr]">

            {/* INFORMACIÓN DEL EVENTO */}
            <div className="min-w-0 space-y-7">

              {/* IMAGEN Y NOMBRE */}
              <article className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm">

                <div className="relative aspect-[16/7] w-full overflow-hidden bg-[#DCE9DF]">
                  {imagenEvento ? (
                    <img
                      src={imagenEvento}
                      alt={evento.nombre}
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
                    {evento.nombre}
                  </h2>

                  <p className="mt-4 whitespace-pre-line leading-7 text-gray-600">
                    {evento.descripcion ||
                      "Descubre esta experiencia turística en Colombia."}
                  </p>
                </div>
              </article>

              {/* FECHA Y PRECIO */}
              <div className="grid gap-4 sm:grid-cols-2">

                <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCE9DF] text-xl">
                      📅
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Fecha del evento
                      </p>

                      <p className="mt-1 font-bold text-emerald-950">
                        {fechaEvento}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCE9DF] text-xl">
                      💰
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Precio por persona
                      </p>

                      <p className="mt-1 text-xl font-extrabold text-emerald-700">
                        {formatearPrecio(evento.precio)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* QUÉ INCLUYE */}
              {evento.incluye && (
                <article className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm md:p-7">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCE9DF] text-xl">
                      ✓
                    </div>

                    <h2 className="text-xl font-bold text-emerald-950">
                      ¿Qué incluye?
                    </h2>
                  </div>

                  <p className="whitespace-pre-line leading-7 text-gray-600">
                    {evento.incluye}
                  </p>
                </article>
              )}

              {/* QUÉ NO INCLUYE */}
              {evento.no_incluye && (
                <article className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm md:p-7">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCE9DF] text-xl">
                      !
                    </div>

                    <h2 className="text-xl font-bold text-emerald-950">
                      ¿Qué no incluye?
                    </h2>
                  </div>

                  <p className="whitespace-pre-line leading-7 text-gray-600">
                    {evento.no_incluye}
                  </p>
                </article>
              )}

              {/* RECOMENDACIONES */}
              {evento.recomendaciones && (
                <article className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm md:p-7">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCE9DF] text-xl">
                      ✨
                    </div>

                    <h2 className="text-xl font-bold text-emerald-950">
                      Recomendaciones
                    </h2>
                  </div>

                  <p className="whitespace-pre-line leading-7 text-gray-600">
                    {evento.recomendaciones}
                  </p>
                </article>
              )}
            </div>

            {/* PANEL DE RESERVA */}
            <aside className="h-fit overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm lg:sticky lg:top-24">

              <div className="bg-emerald-950 p-6 text-white">
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
                  Azyra Colombia
                </p>

                <h2 className="mt-2 text-2xl font-extrabold">
                  Reserva tu lugar
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-emerald-100">
                  Selecciona cuántas personas asistirán a esta experiencia.
                </p>
              </div>

              <div className="space-y-5 p-6">

                {/* DISPONIBILIDAD */}
                <div className="space-y-4 rounded-2xl bg-[#F5F8F5] p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm text-gray-600">
                      Cupos disponibles
                    </p>

                    <strong className="text-lg text-emerald-950">
                      {disponibilidad ? cuposDisponibles : "—"}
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
                      {disponibilidad
                        ? cuposRestantesEstimados
                        : "—"}
                    </strong>
                  </div>

                  {agotado && (
                    <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
                      Cupos agotados
                    </p>
                  )}

                  {personasSeleccionadas > cuposDisponibles &&
                    disponibilidad && (
                      <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                        No hay suficientes cupos para esa cantidad de personas.
                      </p>
                    )}
                </div>

                {/* FORMULARIO */}
                <form onSubmit={manejarReserva} className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-emerald-950">
                      Cantidad de personas
                    </label>

                    <input
                      type="number"
                      min="1"
                      step="1"
                      max={cuposDisponibles || 1}
                      value={personas}
                      onChange={(e) => {
                        setPersonas(e.target.value);
                        setError("");
                        setMensaje("");
                      }}
                      className="w-full rounded-xl border border-emerald-100 bg-[#FAFCFA] px-4 py-3 text-gray-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                      required
                      disabled={agotado || !disponibilidad}
                    />
                  </div>

                  {error && (
                    <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      {error}
                    </p>
                  )}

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

                  <button
                    type="submit"
                    disabled={
                      reservando ||
                      agotado ||
                      !disponibilidad ||
                      !cantidadValida
                    }
                    className="w-full rounded-xl bg-emerald-900 px-5 py-3.5 font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {agotado
                      ? "Cupos agotados"
                      : reservando
                        ? "Procesando reserva..."
                        : "Reservar ahora"}
                  </button>
                </form>

                <p className="text-center text-xs leading-relaxed text-gray-500">
                  Vive Colombia con Azyra. Tu próxima experiencia comienza aquí.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}

export default DetalleEvento;
