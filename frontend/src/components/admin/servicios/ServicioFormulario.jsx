
import { useEffect, useState } from "react";
import { subirImagenServicioAPI } from "../../../services/imagenService";

const FORMULARIO_INICIAL = {
  nombre: "",
  descripcion: "",
  precio: "",
  duracion: "",
  cupos: "",
  imagen: "",
};

function ServicioFormulario({
  servicio,
  onGuardar,
  onCerrar,
  guardando,
  error,
}) {
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
  const [subiendoImagen, setSubiendoImagen] = useState(false);
  const [errorImagen, setErrorImagen] = useState("");

  useEffect(() => {
    if (servicio) {
      setFormulario({
        nombre: servicio.nombre ?? "",
        descripcion: servicio.descripcion ?? "",
        precio: servicio.precio ?? "",
        duracion: servicio.duracion ?? "",
        cupos: servicio.cupos ?? "",
        imagen: servicio.imagen ?? "",
      });
    } else {
      setFormulario(FORMULARIO_INICIAL);
    }

    setErrorImagen("");
    setSubiendoImagen(false);
  }, [servicio]);

  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  };

  // ==========================================
  // SUBIR IMAGEN A CLOUDINARY
  // ==========================================

  const manejarSeleccionImagen = async (e) => {
    const archivo = e.target.files?.[0];

    if (!archivo) return;

    setErrorImagen("");

    const tiposPermitidos = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!tiposPermitidos.includes(archivo.type)) {
      setErrorImagen("Solo se permiten imágenes JPG, PNG o WEBP.");
      e.target.value = "";
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      setErrorImagen("La imagen no puede superar los 5 MB.");
      e.target.value = "";
      return;
    }

    try {
      setSubiendoImagen(true);

      const respuesta = await subirImagenServicioAPI(archivo);

      setFormulario((anterior) => ({
        ...anterior,
        imagen: respuesta.url,
      }));
    } catch (error) {
      setErrorImagen(
        error.message || "No fue posible subir la imagen."
      );
    } finally {
      setSubiendoImagen(false);
      e.target.value = "";
    }
  };

  // ==========================================
  // QUITAR IMAGEN
  // ==========================================

  const quitarImagen = () => {
    setFormulario((anterior) => ({
      ...anterior,
      imagen: "",
    }));

    setErrorImagen("");
  };

  // ==========================================
  // ENVIAR FORMULARIO
  // ==========================================

  const manejarEnvio = (e) => {
    e.preventDefault();

    if (subiendoImagen) return;

    const datos = {
      nombre: formulario.nombre.trim(),
      descripcion: formulario.descripcion.trim(),
      precio: Number(formulario.precio),
      duracion: formulario.duracion.trim() || null,
      cupos: Number(formulario.cupos),
      imagen: formulario.imagen.trim() || null,
    };

    onGuardar(datos);
  };

  const campoClase =
    "w-full rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm text-emerald-950 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

  const etiquetaClase =
    "mb-2 block text-sm font-semibold text-emerald-950";

  return (
    <form
      onSubmit={manejarEnvio}
      className="relative space-y-6 overflow-hidden rounded-3xl border border-emerald-100 bg-white p-5 shadow-lg sm:p-7"
    >
      {/* ENCABEZADO */}
      <div className="relative overflow-hidden rounded-2xl bg-emerald-950 p-6 text-white">
        <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full border-[18px] border-amber-400/10" />
        <div className="absolute -bottom-12 right-20 h-28 w-28 rounded-full bg-emerald-800/40" />

        <div className="relative z-10">
          <span className="mb-3 inline-block rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
            Administración
          </span>

          <h2 className="text-2xl font-bold">
            {servicio ? "Editar servicio" : "Crear servicio"}
          </h2>

          <p className="mt-2 max-w-lg text-sm leading-relaxed text-emerald-100">
            Completa la información del servicio turístico.
          </p>

          <div className="mt-4 h-1 w-16 rounded-full bg-amber-400" />
        </div>
      </div>

      {/* ERROR GENERAL */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {/* INFORMACIÓN DEL SERVICIO */}
      <div className="space-y-5">
        <div>
          <h3 className="text-base font-bold text-emerald-950">
            Información general
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Datos principales del servicio turístico.
          </p>
          <div className="mt-3 h-px bg-emerald-100" />
        </div>

        <div>
          <label className={etiquetaClase}>
            Nombre del servicio
          </label>

          <input
            type="text"
            name="nombre"
            value={formulario.nombre}
            onChange={manejarCambio}
            minLength={3}
            maxLength={80}
            required
            className={campoClase}
            placeholder="Ej. Tour por Guatapé"
          />
        </div>

        <div>
          <label className={etiquetaClase}>
            Descripción
          </label>

          <textarea
            name="descripcion"
            value={formulario.descripcion}
            onChange={manejarCambio}
            minLength={10}
            required
            rows={4}
            className={campoClase}
            placeholder="Describe el servicio turístico..."
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={etiquetaClase}>
              Precio (COP)
            </label>

            <input
              type="number"
              name="precio"
              value={formulario.precio}
              onChange={manejarCambio}
              min="0"
              step="0.01"
              required
              className={campoClase}
              placeholder="150000"
            />
          </div>

          <div>
            <label className={etiquetaClase}>
              Cupos disponibles
            </label>

            <input
              type="number"
              name="cupos"
              value={formulario.cupos}
              onChange={manejarCambio}
              min="0"
              step="1"
              required
              className={campoClase}
              placeholder="18"
            />
          </div>
        </div>

        <div>
          <label className={etiquetaClase}>
            Duración
          </label>

          <input
            type="text"
            name="duracion"
            value={formulario.duracion}
            onChange={manejarCambio}
            maxLength={40}
            className={campoClase}
            placeholder="Ej. 8 horas"
          />
        </div>
      </div>

      {/* IMAGEN DEL SERVICIO */}
      <div className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-emerald-950">
            Imagen del servicio
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Agrega una imagen para identificar visualmente el servicio.
          </p>
          <div className="mt-3 h-px bg-emerald-100" />
        </div>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={manejarSeleccionImagen}
          disabled={subiendoImagen || guardando}
          className="w-full rounded-xl border border-emerald-100 bg-white p-3 text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:font-semibold file:text-emerald-800 hover:file:bg-emerald-100 disabled:opacity-50"
        />

        <p className="text-xs text-gray-500">
          Formatos JPG, PNG o WEBP. Tamaño máximo: 5 MB.
        </p>

        {subiendoImagen && (
          <p className="rounded-xl bg-[#DCE9DF] p-3 text-sm font-semibold text-emerald-800">
            Subiendo imagen a Cloudinary...
          </p>
        )}

        {errorImagen && (
          <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {errorImagen}
          </p>
        )}

        {formulario.imagen && (
          <div className="mt-4">
            <p className="mb-2 text-sm font-semibold text-emerald-950">
              Vista previa
            </p>

            <div className="relative max-w-sm overflow-hidden rounded-2xl border border-emerald-100 shadow-sm">
              <img
                src={formulario.imagen}
                alt="Vista previa del servicio"
                className="h-48 w-full object-cover"
              />

              <button
                type="button"
                onClick={quitarImagen}
                disabled={subiendoImagen || guardando}
                className="absolute right-2 top-2 rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white shadow-md transition hover:bg-red-700 disabled:opacity-50"
              >
                Quitar imagen
              </button>
            </div>
          </div>
        )}
      </div>

      {/* BOTONES */}
      <div className="flex flex-wrap justify-end gap-3 border-t border-emerald-100 pt-5">
        <button
          type="button"
          onClick={onCerrar}
          disabled={guardando || subiendoImagen}
          className="rounded-xl border border-emerald-200 px-5 py-2.5 text-sm font-semibold text-emerald-900 transition hover:bg-[#DCE9DF] disabled:opacity-50"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={guardando || subiendoImagen}
          className="rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-950 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {subiendoImagen
            ? "Subiendo imagen..."
            : guardando
              ? "Guardando..."
              : servicio
                ? "Actualizar servicio"
                : "Crear servicio"}
        </button>
      </div>
    </form>
  );
}

export default ServicioFormulario;
