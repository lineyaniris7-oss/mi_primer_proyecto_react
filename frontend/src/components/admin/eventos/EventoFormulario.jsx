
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

  // Seleccionar y subir imágenes a Cloudinary
  const manejarSeleccionImagenes = async (e) => {
    const archivos = Array.from(e.target.files || []);

    // Permitir seleccionar nuevamente los mismos archivos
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

  const eliminarImagen = (indice) => {
    setFormulario((anterior) => ({
      ...anterior,
      imagenes: anterior.imagenes.filter(
        (_, posicion) => posicion !== indice
      ),
    }));
  };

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
    "w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

  return (
    <form
      onSubmit={manejarEnvio}
      className="space-y-5 rounded-xl bg-white p-6 shadow-md"
    >
      <div>
        <h2 className="text-xl font-bold text-gray-800">
          {evento ? "Editar evento" : "Crear evento"}
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Completa la información del evento turístico.
        </p>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div>
        <label className="mb-1 block font-medium text-gray-700">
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
        <label className="mb-1 block font-medium text-gray-700">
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
          placeholder="Describe el evento turístico..."
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1 block font-medium text-gray-700">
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
          <label className="mb-1 block font-medium text-gray-700">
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
            placeholder="50000"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block font-medium text-gray-700">
          ¿Qué incluye?
        </label>

        <textarea
          name="incluye"
          value={formulario.incluye}
          onChange={manejarCambio}
          rows={3}
          className={campoClase}
          placeholder="Describe lo que incluye el evento..."
        />
      </div>

      <div>
        <label className="mb-1 block font-medium text-gray-700">
          ¿Qué no incluye?
        </label>

        <textarea
          name="no_incluye"
          value={formulario.no_incluye}
          onChange={manejarCambio}
          rows={3}
          className={campoClase}
          placeholder="Describe lo que no incluye..."
        />
      </div>

      <div>
        <label className="mb-1 block font-medium text-gray-700">
          Recomendaciones
        </label>

        <textarea
          name="recomendaciones"
          value={formulario.recomendaciones}
          onChange={manejarCambio}
          rows={3}
          className={campoClase}
          placeholder="Recomendaciones para los asistentes..."
        />
      </div>

      {/* IMÁGENES DEL EVENTO */}
      <div className="space-y-2">
        <label className="block font-medium text-gray-700">
          Imagen del evento
        </label>

        <p className="text-xs text-gray-500">
          Formatos JPG, PNG o WEBP. Tamaño máximo: 5 MB.
        </p>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={manejarSeleccionImagenes}
          disabled={subiendoImagenes || guardando}
          className="w-full rounded-lg border border-gray-300 p-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-100 file:px-4 file:py-2 file:font-semibold file:text-emerald-800 hover:file:bg-emerald-200"
        />

        {subiendoImagenes && (
          <p className="text-sm text-blue-600">
            Subiendo imágenes...
          </p>
        )}

        {errorImagen && (
          <p className="text-sm text-red-600">
            {errorImagen}
          </p>
        )}

        {formulario.imagenes.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {formulario.imagenes.map((imagen, indice) => (
              <div
                key={`${imagen}-${indice}`}
                className="overflow-hidden rounded-lg border border-gray-200"
              >
                <img
                  src={imagen}
                  alt={`Imagen ${indice + 1} del evento`}
                  className="h-28 w-full object-cover"
                />

                <button
                  type="button"
                  onClick={() => eliminarImagen(indice)}
                  disabled={subiendoImagenes || guardando}
                  className="w-full bg-red-50 px-2 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                >
                  Quitar imagen
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
        La capacidad de cada evento es fija: 30 personas.
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={onCerrar}
          disabled={guardando || subiendoImagenes}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-gray-700 hover:bg-gray-100 disabled:opacity-50"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={guardando || subiendoImagenes}
          className="rounded-lg bg-emerald-700 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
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
