
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { obtenerServicioPublicoAPI } from "../services/servicioService";

import {
  consultarDisponibilidadAPI,
  crearReservaAPI,
} from "../services/reservaService";

function DetalleServicio() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [servicio, setServicio] = useState(null);
  const [fechaReserva, setFechaReserva] = useState("");
  const [cantidadPersonas, setCantidadPersonas] = useState(1);
  const [disponibilidad, setDisponibilidad] = useState(null);

  const [cargando, setCargando] = useState(true);
  const [consultando, setConsultando] = useState(false);
  const [reservando, setReservando] = useState(false);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const fechaActual = new Date();

  const fechaMinima = [
    fechaActual.getFullYear(),
    String(fechaActual.getMonth() + 1).padStart(2, "0"),
    String(fechaActual.getDate()).padStart(2, "0"),
  ].join("-");

  useEffect(() => {
    const cargarServicio = async () => {
      try {
        setCargando(true);
        setError("");

        const datos = await obtenerServicioPublicoAPI(id);
        setServicio(datos);
      } catch (err) {
        setError(err.message || "No fue posible cargar el servicio.");
      } finally {
        setCargando(false);
      }
    };

    cargarServicio();
  }, [id]);

  useEffect(() => {
    if (!fechaReserva) {
      setDisponibilidad(null);
      return;
    }

    let activo = true;

    const consultarDisponibilidad = async () => {
      try {
        setConsultando(true);
        setError("");
        setDisponibilidad(null);

        const datos = await consultarDisponibilidadAPI(fechaReserva);

        if (activo) {
          setDisponibilidad(datos);
        }
      } catch (err) {
        if (activo) {
          setError(
            err.message || "No fue posible consultar los cupos disponibles."
          );
        }
      } finally {
        if (activo) {
          setConsultando(false);
        }
      }
    };

    consultarDisponibilidad();

    return () => {
      activo = false;
    };
  }, [fechaReserva]);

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
    personasSeleccionadas >= 1 &&
    personasSeleccionadas <= cuposDisponibles;

  const manejarReserva = async (e) => {
    e.preventDefault();

    setError("");
    setMensaje("");

    if (!fechaReserva) {
      setError("Selecciona la fecha de tu reserva.");
      return;
    }

    if (fechaReserva < fechaMinima) {
      setError("No puedes reservar para una fecha pasada.");
      return;
    }

    if (!Number.isInteger(personasSeleccionadas) || !cantidadValida) {
      setError("Selecciona una cantidad válida de personas según los cupos disponibles.");
      return;
    }

    if (consultando || !disponibilidad) {
      setError("Espera a que se consulte la disponibilidad.");
      return;
    }

    const datosReserva = {
      servicio_id: servicio.id,
      fecha_reserva: fechaReserva,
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
        "reservaPendiente",
        JSON.stringify(datosReserva)
      );

      setMensaje(
        "Para completar tu reserva debes iniciar sesión o registrarte como cliente."
      );
      return;
    }

    try {
      setReservando(true);

      await crearReservaAPI(datosReserva);

      navigate("/cliente", {
        state: { abrirMisReservas: true },
      });
    } catch (err) {
      setError(err.message || "No fue posible crear la reserva.");
    } finally {
      setReservando(false);
    }
  };

  if (cargando) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-600">Cargando servicio...</p>
      </div>
    );
  }

  if (error && !servicio) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <p className="text-red-600">{error}</p>

        <button
          onClick={() => navigate("/servicios")}
          className="mt-5 rounded-lg bg-emerald-700 px-5 py-2 text-white"
        >
          Volver a servicios
        </button>
      </div>
    );
  }

  if (!servicio) return null;

  return (
    <section className="min-h-screen bg-gray-50 px-5 py-12">
      <div className="mx-auto max-w-6xl">
        <button
          onClick={() => navigate("/servicios")}
          className="mb-8 font-medium text-emerald-700 hover:text-emerald-900"
        >
          ← Volver a servicios
        </button>

        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            {servicio.imagen ? (
              <img
                src={servicio.imagen}
                alt={servicio.nombre}
                className="h-80 w-full rounded-2xl object-cover shadow-md"
              />
            ) : (
              <div className="flex h-80 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                Imagen no disponible
              </div>
            )}

            <h1 className="mt-6 text-3xl font-bold text-gray-900">
              {servicio.nombre}
            </h1>

            <p className="mt-4 leading-7 text-gray-600">
              {servicio.descripcion}
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">Precio</p>

                <p className="mt-1 text-xl font-bold text-emerald-800">
                  {Number(servicio.precio).toLocaleString("es-CO", {
                    style: "currency",
                    currency: "COP",
                    maximumFractionDigits: 0,
                  })}
                </p>
              </div>

              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">Duración</p>

                <p className="mt-1 text-xl font-bold text-gray-800">
                  {servicio.duracion || "Por confirmar"}
                </p>
              </div>
            </div>
          </div>

          <div className="h-fit rounded-2xl bg-white p-7 shadow-md">
            <h2 className="text-2xl font-bold text-gray-900">
              Reserva este servicio
            </h2>

            <p className="mt-2 text-gray-500">
              Selecciona la fecha y la cantidad de personas.
            </p>

            <form onSubmit={manejarReserva} className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block font-medium text-gray-700">
                  Fecha de reserva
                </label>

                <input
                  type="date"
                  min={fechaMinima}
                  value={fechaReserva}
                  onChange={(e) => {
                    setFechaReserva(e.target.value);
                    setMensaje("");
                    setError("");
                  }}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                  required
                />
              </div>

              {fechaReserva && (
                <div className="space-y-3 rounded-xl bg-emerald-50 p-4">
                  {consultando ? (
                    <p className="text-gray-600">
                      Consultando disponibilidad...
                    </p>
                  ) : disponibilidad ? (
                    <>
                      <div className="flex justify-between gap-3">
                        <span className="text-gray-600">
                          Cupos disponibles:
                        </span>

                        <strong>{cuposDisponibles}</strong>
                      </div>

                      <div className="flex justify-between gap-3">
                        <span className="text-gray-600">
                          Personas seleccionadas:
                        </span>

                        <strong>{personasSeleccionadas}</strong>
                      </div>

                      <div className="flex justify-between gap-3 border-t border-emerald-200 pt-3">
                        <span className="font-semibold text-emerald-900">
                          Cupos restantes estimados:
                        </span>

                        <strong className="text-xl text-emerald-800">
                          {cuposRestantesEstimados}
                        </strong>
                      </div>

                      {personasSeleccionadas > cuposDisponibles && (
                        <p className="text-sm text-red-600">
                          No hay suficientes cupos para esa cantidad de personas.
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-gray-600">
                      No hay información de disponibilidad todavía.
                    </p>
                  )}
                </div>
              )}

              <div>
                <label className="mb-2 block font-medium text-gray-700">
                  Cantidad de personas
                </label>

                <input
                  type="number"
                  min="1"
                  step="1"
                  value={cantidadPersonas}
                  onChange={(e) => {
                    setCantidadPersonas(e.target.value);
                    setMensaje("");
                    setError("");
                  }}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                  required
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
                  consultando ||
                  !fechaReserva ||
                  !disponibilidad ||
                  !cantidadValida
                }
                className="w-full rounded-lg bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {reservando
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

export default DetalleServicio;
