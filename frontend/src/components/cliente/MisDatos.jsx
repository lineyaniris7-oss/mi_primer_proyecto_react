
import { useEffect, useState } from "react";

import {
  obtenerUsuarioActualAPI,
  actualizarDatosUsuarioAPI,
} from "../../services/authService";

// ICONOS SVG
function Icono({ nombre, size = 20, className = "" }) {
  const iconos = {
    usuario: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
      </>
    ),
    correo: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="3" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    identificacion: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <circle cx="9" cy="10" r="2" />
        <path d="M6 16c.7-2 5.3-2 6 0m3-6h3m-3 4h3" />
      </>
    ),
    seguridad: (
      <>
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    editar: (
      <>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
      </>
    ),
    guardar: (
      <>
        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" />
        <path d="M17 21v-8H7v8M7 3v5h8" />
      </>
    ),
    cerrar: <path d="m18 6-12 12M6 6l12 12" />,
    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 2.5 2.5L16 9" />
      </>
    ),
    escudo: (
      <>
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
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

function MisDatos({ usuario, onUsuarioActualizado }) {
  const [datos, setDatos] = useState(usuario || null);

  const [formulario, setFormulario] = useState({
    nombre: "",
    apellido: "",
    correo: "",
  });

  const [cargando, setCargando] = useState(true);
  const [editando, setEditando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setCargando(true);
        setError("");

        const respuesta = await obtenerUsuarioActualAPI();

        setDatos(respuesta);

        setFormulario({
          nombre: respuesta.nombre || "",
          apellido: respuesta.apellido || "",
          correo: respuesta.correo || "",
        });
      } catch (err) {
        setError(
          err.message || "No fue posible cargar tus datos personales."
        );
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, []);

  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  };

  const cancelarEdicion = () => {
    setFormulario({
      nombre: datos?.nombre || "",
      apellido: datos?.apellido || "",
      correo: datos?.correo || "",
    });

    setEditando(false);
    setError("");
    setMensaje("");
  };

  const guardarCambios = async (e) => {
    e.preventDefault();

    setError("");
    setMensaje("");

    const nombre = formulario.nombre.trim();
    const apellido = formulario.apellido.trim();
    const correo = formulario.correo.trim().toLowerCase();

    if (!nombre || !apellido || !correo) {
      setError("Todos los campos son obligatorios.");
      return;
    }

    if (nombre.length < 2 || apellido.length < 2) {
      setError(
        "El nombre y el apellido deben tener al menos 2 caracteres."
      );
      return;
    }

    if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/.test(nombre)) {
      setError("El nombre solo debe contener letras.");
      return;
    }

    if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/.test(apellido)) {
      setError("El apellido solo debe contener letras.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }

    try {
      setGuardando(true);

      const respuesta = await actualizarDatosUsuarioAPI({
        nombre,
        apellido,
        correo,
      });

      const datosActualizados = {
        ...datos,
        ...respuesta,
        nombre: respuesta.nombre,
        apellido: respuesta.apellido,
        nombre_completo:
          respuesta.nombre_completo || `${nombre} ${apellido}`,
      };

      setDatos(datosActualizados);

      setFormulario({
        nombre: respuesta.nombre,
        apellido: respuesta.apellido,
        correo: respuesta.correo,
      });

      onUsuarioActualizado?.({
        ...usuario,
        id: respuesta.id,
        correo: respuesta.correo,
        nombre:
          respuesta.nombre_completo ||
          `${respuesta.nombre} ${respuesta.apellido}`.trim(),
        rol: respuesta.rol,
      });

      setEditando(false);
      setMensaje("¡Tus datos se actualizaron correctamente!");
    } catch (err) {
      setError(
        err.message || "No fue posible actualizar tus datos."
      );
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return (
      <div className="flex min-h-[450px] flex-col items-center justify-center gap-5">
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-950 text-white">
          <Icono nombre="usuario" size={27} />
          <span className="absolute -right-1 -top-1 h-4 w-4 animate-pulse rounded-full border-2 border-white bg-amber-400" />
        </div>

        <div className="text-center">
          <p className="font-bold text-emerald-950">
            Preparando tu perfil
          </p>
          <p className="mt-1 text-sm text-gray-400">
            Estamos consultando tus datos personales...
          </p>
        </div>
      </div>
    );
  }

  if (error && !datos) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const nombreCompleto =
    datos?.nombre_completo ||
    `${datos?.nombre || ""} ${datos?.apellido || ""}`.trim();

  const inicial = datos?.nombre?.charAt(0)?.toUpperCase() || "C";

  const campos = [
    {
      titulo: "Nombre completo",
      valor: nombreCompleto || "No disponible",
      descripcion: "Nombre y apellido registrados",
      icono: "usuario",
    },
    {
      titulo: "Correo electrónico",
      valor: datos?.correo || "No disponible",
      descripcion: "Medio de contacto de tu cuenta",
      icono: "correo",
    },
    {
      titulo: "Identificador de usuario",
      valor: datos?.id ?? "No disponible",
      descripcion: "Código único de tu cuenta",
      icono: "identificacion",
    },
    {
      titulo: "Rol de la cuenta",
      valor: datos?.rol || "Cliente",
      descripcion: "Tipo de acceso en Azyra",
      icono: "seguridad",
    },
  ];

  return (
    <div className="space-y-7 pb-8">

      {/* PORTADA */}
      <section className="relative isolate overflow-hidden rounded-[28px] bg-emerald-950 px-6 py-8 text-white shadow-xl shadow-emerald-950/10 sm:px-9 sm:py-10">
        <div className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full border-[35px] border-white/[0.04]" />
        <div className="absolute -bottom-28 right-32 -z-10 h-64 w-64 rounded-full bg-emerald-700/30 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
              <Icono nombre="seguridad" size={14} />
              Mi cuenta Azyra
            </div>

            <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Tu información,
              <span className="block text-amber-300">
                siempre bajo tu control.
              </span>
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-emerald-100/75 sm:text-base">
              Consulta los datos asociados a tu cuenta y mantén
              actualizada tu información personal para disfrutar
              de tu experiencia en Azyra.
            </p>
          </div>

          <div className="hidden h-36 w-36 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] lg:flex">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-amber-400 text-4xl font-bold text-emerald-950 shadow-lg shadow-black/10">
              {inicial}
            </div>
          </div>
        </div>

        <div className="relative mt-8 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5 text-xs text-emerald-100/70">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            Perfil personal
          </span>
          <span className="hidden sm:inline">•</span>
          <span>Administra tu información de contacto</span>
        </div>
      </section>

      {/* ENCABEZADO DEL PERFIL */}
      <section className="relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#DCE9DF] text-3xl font-bold text-emerald-900">
            {inicial}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
              Perfil de usuario
            </p>

            <h3 className="mt-2 break-words text-2xl font-bold text-emerald-950">
              {nombreCompleto || "Cliente"}
            </h3>

            <p className="mt-1 break-all text-sm text-gray-500">
              {datos?.correo || "Correo no disponible"}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2.5 sm:self-center">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-bold text-emerald-800">
              Cuenta activa
            </span>
          </div>
        </div>
      </section>

      {/* MENSAJES DE ESTADO */}
      {mensaje && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <Icono nombre="check" size={20} />
          <span>{mensaje}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* INFORMACIÓN PERSONAL */}
      <section className="overflow-hidden rounded-[24px] border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:px-7">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Información de tu cuenta
              </p>
            </div>

            <h3 className="mt-2 text-xl font-bold text-emerald-950">
              Datos personales
            </h3>

            <p className="mt-1 text-sm text-gray-400">
              Información registrada en tu perfil.
            </p>
          </div>

          {!editando && (
            <button
              type="button"
              onClick={() => {
                setMensaje("");
                setError("");
                setEditando(true);
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
            >
              <Icono nombre="editar" size={16} />
              Editar mis datos
            </button>
          )}
        </div>

        {!editando ? (
          <div className="p-5 sm:p-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {campos.map((campo) => (
                <div
                  key={campo.titulo}
                  className="group rounded-2xl border border-gray-100 bg-[#F8FAF8] p-5 transition hover:border-emerald-200 hover:bg-[#F3F8F4]"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DCE9DF] text-emerald-800 transition group-hover:bg-emerald-950 group-hover:text-white">
                      <Icono nombre={campo.icono} size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                        {campo.titulo}
                      </p>

                      <p className="mt-2 break-words text-base font-bold text-emerald-950">
                        {campo.valor}
                      </p>

                      <p className="mt-2 text-xs leading-5 text-gray-400">
                        {campo.descripcion}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <div className="mt-0.5 text-amber-700">
                <Icono nombre="seguridad" size={19} />
              </div>

              <div>
                <p className="text-sm font-bold text-amber-900">
                  Información protegida
                </p>
                <p className="mt-1 text-xs leading-5 text-amber-800">
                  Tu identificador y el rol de tu cuenta son datos
                  administrados por Azyra y no se pueden modificar
                  desde este apartado.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={guardarCambios} className="p-5 sm:p-7">
            <div className="mb-6 rounded-xl border border-emerald-100 bg-[#F5F8F5] p-4">
              <p className="text-sm font-bold text-emerald-950">
                Actualiza tu información
              </p>
              <p className="mt-1 text-xs leading-5 text-gray-500">
                Modifica los campos que necesites y guarda los cambios
                para actualizar tu perfil.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="nombre"
                  className="mb-2 block text-sm font-bold text-emerald-950"
                >
                  Nombre
                </label>

                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  value={formulario.nombre}
                  onChange={manejarCambio}
                  maxLength={40}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-[#FAFCFA] px-4 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-emerald-700 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label
                  htmlFor="apellido"
                  className="mb-2 block text-sm font-bold text-emerald-950"
                >
                  Apellido
                </label>

                <input
                  id="apellido"
                  name="apellido"
                  type="text"
                  value={formulario.apellido}
                  onChange={manejarCambio}
                  maxLength={40}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-[#FAFCFA] px-4 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-emerald-700 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="correo"
                  className="mb-2 block text-sm font-bold text-emerald-950"
                >
                  Correo electrónico
                </label>

                <input
                  id="correo"
                  name="correo"
                  type="email"
                  value={formulario.correo}
                  onChange={manejarCambio}
                  maxLength={60}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-[#FAFCFA] px-4 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-emerald-700 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <Icono nombre="seguridad" size={19} className="mt-0.5 shrink-0 text-amber-700" />

              <p className="text-xs leading-5 text-amber-900">
                El identificador de usuario y el rol de tu cuenta no se
                pueden modificar desde este formulario.
              </p>
            </div>

            <div className="mt-7 flex flex-col justify-end gap-3 border-t border-gray-100 pt-6 sm:flex-row">
              <button
                type="button"
                onClick={cancelarEdicion}
                disabled={guardando}
                className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                <Icono nombre="cerrar" size={16} />
                Cancelar
              </button>

              <button
                type="submit"
                disabled={guardando}
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-950 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Icono nombre="guardar" size={16} />
                {guardando ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

export default MisDatos;
