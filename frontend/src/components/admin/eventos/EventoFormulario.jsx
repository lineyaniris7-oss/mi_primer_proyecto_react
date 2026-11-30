
import { useEffect, useState } from "react";
import { subirImagenEventoAPI } from "../../../services/imagenService";

const FORMULARIO_INICIAL = {
  nombre: "",
  descripcion: "",
  fecha: "",
  precio: "",
  incluye: "",
  no_incluye: "",
  recomendaciones: "",
  imagenes: [],
};

function EventoFormulario({
  evento,
  onGuardar,
  onCerrar,
  guardando,
  error,
}) {
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
  const [subiendoImagenes, setSubiendoImagenes] = useState(false);
  const [errorImagen, setErrorImagen] = useState("");

  useEffect(() => {
    if (evento) {
      setFormulario({
        nombre: evento.nombre ?? "",
        descripcion: evento.descripcion ?? "",
        fecha: evento.fecha ?? "",
        precio: evento.precio ?? "",
        incluye: evento.incluye ?? "",
        no_incluye: evento.no_incluye ?? "",
        recomendaciones: evento.recomendaciones ?? "",
        imagenes: evento.imagenes ?? [],
      });
    } else {
      setFormulario(FORMULARIO_INICIAL);
    }

    setErrorImagen("");
  }, [evento]);

  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  };

  // SELECCIONAR Y SUBIR IMÁGENES
  const manejarSeleccionImagenes = async (e) => {
    const archivos = Array.from(e.target.files || []);

    e.target.value = "";

    if (archivos.length === 0) return;

    setErrorImagen("");
    setSubiendoImagenes(true);

    try {
      for (const archivo of archivos) {
        const tiposPermitidos = [
          "image/jpeg",
          "image/png",
          "image/webp",
        ];

        if (!tiposPermitidos.includes(archivo.type)) {
          throw new Error(
            `${archivo.name}: formato no permitido. Usa JPG, PNG o WEBP.`
          );
        }

        if (archivo.size > 5 * 1024 * 1024) {
          throw new Error(
            `${archivo.name}: la imagen supera el límite de 5 MB.`
          );
        }

        const resultado = await subirImagenEventoAPI(archivo);

        if (!resultado?.url) {
          throw new Error(
            `No se recibió la dirección de ${archivo.name}.`
          );
        }

        setFormulario((anterior) => ({
          ...anterior,
          imagenes: [...anterior.imagenes, resultado.url],
        }));
      }
    } catch (error) {
      setErrorImagen(
        error.message || "No fue posible subir las imágenes."
      );
    } finally {
      setSubiendoImagenes(false);
    }
  };

  // ELIMINAR IMAGEN
  const eliminarImagen = (indice) => {
    setFormulario((anterior) => ({
      ...anterior,
      imagenes: anterior.imagenes.filter(
        (_, posicion) => posicion !== indice
      ),
    }));
  };

  // GUARDAR EVENTO
  const manejarEnvio = (e) => {
    e.preventDefault();

    if (subiendoImagenes) return;

    const datos = {
      nombre: formulario.nombre.trim(),
      descripcion: formulario.descripcion.trim(),
      fecha: formulario.fecha,
      precio: Number(formulario.precio),
      incluye: formulario.incluye.trim() || null,
      no_incluye: formulario.no_incluye.trim() || null,
      recomendaciones: formulario.recomendaciones.trim() || null,
      imagenes: formulario.imagenes,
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
      className="space-y-6 rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-7"
    >
      {/* ENCABEZADO */}
      <div className="relative overflow-hidden rounded-3xl bg-emerald-950 p-6 text-white shadow-lg sm:p-8">
        <div className="absolute -right-10 -top-12 h-44 w-44 rounded-full border-[22px] border-amber-400/10" />
        <div className="absolute -bottom-16 right-32 h-36 w-36 rounded-full bg-emerald-800/40" />

        <div className="relative z-10">
          <span className="mb-3 inline-block rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
            Gestión de eventos
          </span>

          <h2 className="text-2xl font-bold sm:text-3xl">
            {evento ? "Editar evento" : "Crear evento"}
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-relaxed text-emerald-100">
            {evento
              ? "Actualiza la información y los detalles de esta experiencia turística."
              : "Registra una nueva experiencia turística para que los viajeros puedan descubrirla."}
          </p>

          <div className="mt-4 h-1 w-16 rounded-full bg-amber-400" />
        </div>
      </div>

      {/* MENSAJES */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {/* INFORMACIÓN GENERAL */}
      <section className="space-y-5">
        <div className="flex items-center gap-3 border-b border-emerald-100 pb-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCE9DF] text-lg text-emerald-900">
            ✎
          </span>

          <div>
            <h3 className="font-bold text-emerald-950">
              Información general
            </h3>
            <p className="text-xs text-gray-500">
              Datos principales del evento turístico.
            </p>
          </div>
        </div>

        <div>
          <label className={etiquetaClase}>
            Nombre del evento
          </label>

          <input
            type="text"
            name="nombre"
            value={formulario.nombre}
            onChange={manejarCambio}
            minLength={3}
            maxLength={100}
            required
            className={campoClase}
            placeholder="Ej. Festival de las flores"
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
            className={`${campoClase} resize-y`}
            placeholder="Describe el evento turístico y lo que podrán disfrutar los asistentes..."
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={etiquetaClase}>
              Fecha del evento
            </label>

            <input
              type="date"
              name="fecha"
              value={formulario.fecha}
              onChange={manejarCambio}
              required
              className={campoClase}
            />
          </div>

          <div>
            <label className={etiquetaClase}>
              Precio (COP)
            </label>

            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-emerald-700">
                $
              </span>

              <input
                type="number"
                name="precio"
                value={formulario.precio}
                onChange={manejarCambio}
                min="0"
                step="0.01"
                required
                className={`${campoClase} pl-9`}
                placeholder="50000"
              />
            </div>
          </div>
        </div>
      </section>

      {/* DETALLES DEL EVENTO */}
      <section className="space-y-5">
        <div className="flex items-center gap-3 border-b border-emerald-100 pb-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCE9DF] text-lg text-emerald-900">
            ☼
          </span>

          <div>
            <h3 className="font-bold text-emerald-950">
              Detalles de la experiencia
            </h3>
            <p className="text-xs text-gray-500">
              Información útil para los viajeros.
            </p>
          </div>
        </div>

        <div>
          <label className={etiquetaClase}>
            ¿Qué incluye?
          </label>

          <textarea
            name="incluye"
            value={formulario.incluye}
            onChange={manejarCambio}
            rows={3}
            className={`${campoClase} resize-y`}
            placeholder="Describe los servicios y beneficios incluidos..."
          />
        </div>

        <div>
          <label className={etiquetaClase}>
            ¿Qué no incluye?
          </label>

          <textarea
            name="no_incluye"
            value={formulario.no_incluye}
            onChange={manejarCambio}
            rows={3}
            className={`${campoClase} resize-y`}
            placeholder="Indica los gastos o servicios no incluidos..."
          />
        </div>

        <div>
          <label className={etiquetaClase}>
            Recomendaciones
          </label>

          <textarea
            name="recomendaciones"
            value={formulario.recomendaciones}
            onChange={manejarCambio}
            rows={3}
            className={`${campoClase} resize-y`}
            placeholder="Consejos para que los asistentes disfruten su experiencia..."
          />
        </div>
      </section>

      {/* IMÁGENES */}
      <section className="space-y-4">
        <div className="flex items-center gap-3 border-b border-emerald-100 pb-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCE9DF] text-lg text-emerald-900">
            ▧
          </span>

          <div>
            <h3 className="font-bold text-emerald-950">
              Galería del evento
            </h3>
            <p className="text-xs text-gray-500">
              Agrega fotografías para mostrar la experiencia.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border-2 border-dashed border-emerald-200 bg-[#DCE9DF]/30 p-5 transition hover:border-emerald-400">
          <label className={etiquetaClase}>
            Seleccionar imágenes
          </label>

          <p className="mb-4 text-xs leading-relaxed text-gray-500">
            Formatos permitidos: JPG, PNG o WEBP. Tamaño máximo: 5 MB por imagen.
          </p>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={manejarSeleccionImagenes}
            disabled={subiendoImagenes || guardando}
            className="w-full rounded-xl border border-emerald-100 bg-white p-2 text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-950 file:px-4 file:py-2 file:font-semibold file:text-white file:transition hover:file:bg-emerald-800 disabled:opacity-50"
          />

          {subiendoImagenes && (
            <div className="mt-4 flex items-center gap-3 rounded-xl bg-white p-3">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-100 border-t-emerald-700" />
              <p className="text-sm font-medium text-emerald-900">
                Subiendo imágenes a la galería...
              </p>
            </div>
          )}

          {errorImagen && (
            <p className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
              {errorImagen}
            </p>
          )}
        </div>

        {formulario.imagenes.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-emerald-950">
                Imágenes seleccionadas
              </h4>

              <span className="rounded-full bg-[#DCE9DF] px-3 py-1 text-xs font-bold text-emerald-950">
                {formulario.imagenes.length}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {formulario.imagenes.map((imagen, indice) => (
                <div
                  key={`${imagen}-${indice}`}
                  className="group overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm transition hover:shadow-md"
                >
                  <div className="relative">
                    <img
                      src={imagen}
                      alt={`Imagen ${indice + 1} del evento`}
                      className="h-32 w-full object-cover transition duration-300 group-hover:scale-105"
                    />

                    <span className="absolute left-2 top-2 rounded-full bg-emerald-950/80 px-2 py-1 text-[10px] font-bold text-white">
                      Imagen {indice + 1}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => eliminarImagen(indice)}
                    disabled={subiendoImagenes || guardando}
                    className="w-full border-t border-red-100 bg-red-50 px-2 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                  >
                    Quitar imagen
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* CAPACIDAD */}
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-[#DCE9DF]/60 p-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-lg text-amber-300">
          ♙
        </span>

        <div>
          <p className="text-sm font-bold text-emerald-950">
            Capacidad del evento
          </p>

          <p className="mt-1 text-sm leading-relaxed text-emerald-800">
            Cada evento cuenta con una capacidad máxima fija de 30 personas.
          </p>
        </div>
      </div>

      {/* BOTONES */}
      <div className="flex flex-col-reverse justify-end gap-3 border-t border-emerald-100 pt-5 sm:flex-row">
        <button
          type="button"
          onClick={onCerrar}
          disabled={guardando || subiendoImagenes}
          className="rounded-xl border border-emerald-200 bg-white px-6 py-3 text-sm font-bold text-emerald-900 transition hover:bg-[#DCE9DF] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={guardando || subiendoImagenes}
          className="rounded-xl bg-emerald-950 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {subiendoImagenes
            ? "Subiendo imágenes..."
            : guardando
              ? "Guardando..."
              : evento
                ? "Actualizar evento"
                : "Crear evento"}
        </button>
      </div>
    </form>
  );
}

export default EventoFormulario;
