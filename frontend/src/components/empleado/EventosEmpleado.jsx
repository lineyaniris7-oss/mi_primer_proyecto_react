
import { useEffect, useState } from "react";

import {
  listarEventosAPI,
  crearEventoAPI,
} from "../../services/eventoService";

import { obtenerMisPermisosAPI } from "../../services/authService";

import EventoFormulario from "../admin/eventos/EventoFormulario";
import EventosTabla from "../admin/eventos/EventosTabla";

function Icono({ nombre, size = 22, className = "" }) {
  const iconos = {
    calendario: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
        <path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" />
      </>
    ),
    agregar: (
      <>
        <path d="M12 5v14M5 12h14" />
      </>
    ),
    ubicacion: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    check: (
      <>
        <path d="m5 12 4 4L19 6" />
      </>
    ),
    cerrar: (
      <>
        <path d="m18 6-12 12M6 6l12 12" />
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

function EventosEmpleado() {
  const [eventos, setEventos] = useState([]);
  const [modalAbierto, setModalAbierto] = useState(false);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [permisosCargados, setPermisosCargados] = useState(false);
  const [permisos, setPermisos] = useState([]);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  // COMPROBAR PERMISOS EFECTIVOS
  const puedeLeer = permisos.some(
    (permiso) =>
      permiso.modulo === "eventos" &&
      permiso.accion === "leer" &&
      permiso.permitido === true
  );

  const puedeCrear = permisos.some(
    (permiso) =>
      permiso.modulo === "eventos" &&
      permiso.accion === "crear" &&
      permiso.permitido === true
  );

  // CONSULTAR PERMISOS AL BACKEND
  useEffect(() => {
    let activo = true;

    const consultarPermisos = async () => {
      try {
        const datos = await obtenerMisPermisosAPI();

        if (activo) {
          setPermisos(Array.isArray(datos) ? datos : []);
          setError("");
          setPermisosCargados(true);
        }
      } catch (error) {
        if (activo) {
          setPermisos([]);
          setError(error.message);
          setPermisosCargados(true);
        }
      }
    };

    consultarPermisos();

    // ACTUALIZAR PERMISOS CADA 10 SEGUNDOS
    const intervalo = setInterval(consultarPermisos, 10000);

    return () => {
      activo = false;
      clearInterval(intervalo);
    };
  }, []);

  // CARGAR EVENTOS
  const cargarEventos = async () => {
    try {
      setCargando(true);
      setError("");

      const datos = await listarEventosAPI();
      setEventos(datos);
    } catch (error) {
      setError(error.message);
    } finally {
      setCargando(false);
    }
  };

  // CONSULTAR EVENTOS SOLAMENTE SI TIENE PERMISO DE LECTURA
  useEffect(() => {
    if (!permisosCargados) return;

    if (puedeLeer) {
      cargarEventos();
    } else {
      setEventos([]);
      setCargando(false);
    }
  }, [permisosCargados, puedeLeer]);

  // ABRIR FORMULARIO DE CREACIÓN
  const abrirFormulario = () => {
    if (!puedeCrear) {
      setMensaje("");
      setError("No tienes permiso para hacer esto.");
      return;
    }

    setError("");
    setMensaje("");
    setModalAbierto(true);
  };

  // CREAR EVENTO
  const guardarEvento = async (datos) => {
    if (!puedeCrear) {
      setError("No tienes permiso para hacer esto.");
      setModalAbierto(false);
      return;
    }

    try {
      setGuardando(true);
      setError("");
      setMensaje("");

      await crearEventoAPI(datos);

      if (puedeLeer) {
        await cargarEventos();
      }

      setModalAbierto(false);
      setMensaje("Evento creado y enviado correctamente.");
    } catch (error) {
      setError(error.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <section className="space-y-7 pb-8">
      {/* PORTADA */}
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 p-7 text-white shadow-lg sm:p-9">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-24 h-52 w-52 rounded-full bg-amber-400/10 blur-2xl" />

        <div className="relative z-10 flex flex-col justify-between gap-7 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-200">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
              Gestión de experiencias
            </span>

            <h2 className="mt-5 text-3xl font-extrabold leading-tight sm:text-4xl">
              Eventos turísticos
              <span className="block text-amber-300">
                crea nuevas experiencias.
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-emerald-50 sm:text-base">
              Consulta los eventos registrados y crea nuevas propuestas
              para que los viajeros descubran experiencias por Colombia.
            </p>

            <button
              type="button"
              onClick={abrirFormulario}
              disabled={!permisosCargados || !puedeCrear}
              title={
                !puedeCrear
                  ? "No tienes permiso para hacer esto."
                  : "Crear un nuevo evento"
              }
              className={`mt-6 inline-flex items-center gap-3 rounded-xl px-5 py-3 text-sm font-bold shadow-sm transition ${
                permisosCargados && puedeCrear
                  ? "bg-white text-emerald-950 hover:-translate-y-0.5 hover:bg-amber-50"
                  : "cursor-not-allowed bg-gray-200 text-gray-500"
              }`}
            >
              <Icono nombre="agregar" size={19} />
              Crear nuevo evento
            </button>

            {permisosCargados && !puedeCrear && (
              <p className="mt-3 text-sm font-medium text-amber-200">
                No tienes permiso para hacer esto.
              </p>
            )}
          </div>

          <div className="relative hidden h-36 w-36 shrink-0 items-center justify-center rounded-[32px] border border-amber-200/20 bg-white/10 text-amber-300 shadow-inner sm:flex">
            <Icono nombre="calendario" size={76} />

            <div className="absolute -bottom-3 -right-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400 text-emerald-950 shadow-lg">
              <Icono nombre="agregar" size={25} />
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5 text-xs text-emerald-100">
          <span className="font-semibold tracking-wide">
            AZYRA COLOMBIA
          </span>

          <span>Organiza. Comparte. Conecta.</span>
        </div>
      </div>

      {/* ENCABEZADO DE TABLA */}
      <div className="rounded-[24px] border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#DCE9DF] text-emerald-800">
            <Icono nombre="calendario" size={24} />
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-[0.15em] text-emerald-700">
              Panel operativo
            </span>

            <h3 className="mt-1 text-xl font-bold text-gray-800">
              Eventos registrados
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Consulta los eventos disponibles en la plataforma.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-5">
          <div className="flex items-center gap-2 rounded-xl bg-[#F8FAF8] px-4 py-3">
            <Icono
              nombre="ubicacion"
              size={18}
              className="text-emerald-700"
            />

            <span className="text-sm text-gray-600">
              Gestión de eventos de Colombia
            </span>
          </div>

          {puedeLeer && (
            <div className="flex items-center gap-2 rounded-xl bg-[#F8FAF8] px-4 py-3">
              <Icono
                nombre="calendario"
                size={18}
                className="text-emerald-700"
              />

              <span className="text-sm text-gray-600">
                {eventos.length}{" "}
                {eventos.length === 1 ? "evento" : "eventos"} registrados
              </span>
            </div>
          )}
        </div>
      </div>

      {/* MENSAJES */}
      {mensaje && (
        <div className="flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-green-800">
          <Icono
            nombre="check"
            size={21}
            className="mt-0.5 shrink-0"
          />

          <div>
            <p className="font-semibold">
              Operación completada
            </p>

            <p className="mt-1 text-sm">
              {mensaje}
            </p>
          </div>
        </div>
      )}

      {error && !modalAbierto && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
          <Icono
            nombre="cerrar"
            size={21}
            className="mt-0.5 shrink-0"
          />

          <div>
            <p className="font-semibold">
              No fue posible completar la operación
            </p>

            <p className="mt-1 text-sm">
              {error}
            </p>
          </div>
        </div>
      )}

      {/* TABLA O AVISO DE PERMISOS */}
      {!permisosCargados ? (
        <div className="rounded-3xl border border-emerald-100 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-800" />
          <p className="text-sm font-medium text-emerald-800">
            Verificando permisos...
          </p>
        </div>
      ) : puedeLeer ? (
        <div className="overflow-hidden rounded-[24px] border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-5 py-5 sm:px-7">
            <h3 className="font-bold text-gray-800">
              Listado de eventos
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Información de los eventos registrados en Azyra.
            </p>
          </div>

          <div className="p-4 sm:p-6">
            <EventosTabla
              eventos={eventos}
              cargando={cargando}
            />
          </div>
        </div>
      ) : (
        <div className="rounded-[24px] border border-amber-200 bg-amber-50 p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <Icono nombre="calendario" size={28} />
          </div>

          <h3 className="mt-4 text-lg font-bold text-emerald-950">
            Acceso restringido
          </h3>

          <p className="mt-2 text-sm text-gray-600">
            No tienes permiso para consultar los eventos.
          </p>
        </div>
      )}

      {/* FORMULARIO */}
      {modalAbierto && puedeCrear && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-3 backdrop-blur-sm sm:p-5">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[24px] shadow-2xl">
            <EventoFormulario
              key="nuevo-evento"
              evento={null}
              onGuardar={guardarEvento}
              onCerrar={() => {
                setModalAbierto(false);
                setError("");
              }}
              guardando={guardando}
              error={error}
            />
          </div>
        </div>
      )}
    </section>
  );
}

export default EventosEmpleado;
