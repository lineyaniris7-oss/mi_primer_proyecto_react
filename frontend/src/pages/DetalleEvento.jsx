
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { obtenerEventoPublicoAPI } from "../services/eventoService";

import {
  consultarDisponibilidadEventoAPI,
  crearReservaEventoAPI,
} from "../services/reservaEventoService";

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

    if (!Number.isInteger(personasSeleccionadas) || personasSeleccionadas < 1) {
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
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-600">Cargando evento...</p>
      </div>
    );
  }

  if (error && !evento) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <p className="text-red-600">{error}</p>

        <button
          onClick={() => navigate("/eventos")}
          className="mt-5 rounded-lg bg-emerald-700 px-5 py-2 text-white"
        >
          Volver a eventos
        </button>
      </div>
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
    <section className="min-h-screen bg-gray-50 px-5 py-12">
      <div className="mx-auto max-w-6xl">
        <button
          onClick={() => navigate("/eventos")}
          className="mb-8 font-medium text-emerald-700 hover:text-emerald-900"
        >
          ← Volver a eventos
        </button>

        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            {imagenEvento ? (
              <img
                src={imagenEvento}
                alt={evento.nombre}
                className="h-80 w-full rounded-2xl object-cover shadow-md"
              />
            ) : (
              <div className="flex h-80 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                Imagen no disponible
              </div>
            )}

            <h1 className="mt-6 text-3xl font-bold text-gray-900">
              {evento.nombre}
            </h1>

            <p className="mt-4 leading-7 text-gray-600">
              {evento.descripcion}
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">Fecha del evento</p>
                <p className="mt-1 text-lg font-bold text-gray-800">
                  {fechaEvento}
                </p>
              </div>

              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">Precio por persona</p>
                <p className="mt-1 text-xl font-bold text-emerald-800">
                  {Number(evento.precio).toLocaleString("es-CO", {
                    style: "currency",
                    currency: "COP",
                    maximumFractionDigits: 0,
                  })}
                </p>
              </div>
            </div>

            {evento.incluye && (
              <div className="mt-6 rounded-xl bg-white p-5 shadow-sm">
                <h2 className="font-bold text-gray-900">¿Qué incluye?</h2>
                <p className="mt-2 whitespace-pre-line text-gray-600">
                  {evento.incluye}
                </p>
              </div>
            )}

            {evento.no_incluye && (
              <div className="mt-4 rounded-xl bg-white p-5 shadow-sm">
                <h2 className="font-bold text-gray-900">¿Qué no incluye?</h2>
                <p className="mt-2 whitespace-pre-line text-gray-600">
                  {evento.no_incluye}
                </p>
              </div>
            )}

            {evento.recomendaciones && (
              <div className="mt-4 rounded-xl bg-white p-5 shadow-sm">
                <h2 className="font-bold text-gray-900">
                  Recomendaciones
                </h2>
                <p className="mt-2 whitespace-pre-line text-gray-600">
                  {evento.recomendaciones}
                </p>
              </div>
            )}
          </div>

          <div className="h-fit rounded-2xl bg-white p-7 shadow-md">
            <h2 className="text-2xl font-bold text-gray-900">
              Reserva tu lugar
            </h2>

            <p className="mt-2 text-gray-500">
              Selecciona cuántas personas asistirán.
            </p>

            <div className="mt-6 space-y-3 rounded-xl bg-emerald-50 p-5">
              {disponibilidad ? (
                <>
                  <div className="flex justify-between gap-3">
                    <p className="text-sm text-gray-600">
                      Cupos disponibles:
                    </p>
                    <strong>{cuposDisponibles}</strong>
                  </div>

                  <div className="flex justify-between gap-3">
                    <p className="text-sm text-gray-600">
                      Personas seleccionadas:
                    </p>
                    <strong>{personasSeleccionadas}</strong>
                  </div>

                  <div className="flex justify-between gap-3 border-t border-emerald-200 pt-3">
                    <p className="font-semibold text-emerald-900">
                      Cupos restantes estimados:
                    </p>
                    <strong className="text-2xl text-emerald-800">
                      {cuposRestantesEstimados}
                    </strong>
                  </div>
                </>
              ) : (
                <p className="text-gray-600">
                  No se pudo consultar la disponibilidad.
                </p>
              )}

              {agotado && (
                <p className="font-semibold text-red-600">
                  Cupos agotados
                </p>
              )}

              {personasSeleccionadas > cuposDisponibles &&
                disponibilidad && (
                  <p className="text-sm text-red-600">
                    No hay suficientes cupos para esa cantidad de personas.
                  </p>
                )}
            </div>

            <form onSubmit={manejarReserva} className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block font-medium text-gray-700">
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
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                  required
                  disabled={agotado || !disponibilidad}
                />
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              {mensaje && (
                <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                  <p>{mensaje}</p>

                  <div className="mt-3 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => navigate("/login")}
                      className="rounded-lg bg-emerald-700 px-4 py-2 font-medium text-white"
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
                      className="rounded-lg border border-emerald-700 px-4 py-2 font-medium text-emerald-800"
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
                className="w-full rounded-lg bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {agotado
                  ? "Cupos agotados"
                  : reservando
                    ? "Procesando reserva..."
                    : "Reservar ahora"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default DetalleEvento;
