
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
    "w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

  return (
    <form
      onSubmit={manejarEnvio}
      className="space-y-5 rounded-xl bg-white p-6 shadow-md"
    >
      <div>
        <h2 className="text-xl font-bold text-gray-800">
          {servicio ? "Editar servicio" : "Crear servicio"}
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Completa la información del servicio turístico.
        </p>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div>
        <label className="mb-1 block font-medium text-gray-700">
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
          placeholder="Describe el servicio turístico..."
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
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
            placeholder="150000"
          />
        </div>

        <div>
          <label className="mb-1 block font-medium text-gray-700">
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
        <label className="mb-1 block font-medium text-gray-700">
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

      {/* ======================================
          IMAGEN DEL SERVICIO
      ====================================== */}

      <div>
        <label className="mb-2 block font-medium text-gray-700">
          Imagen del servicio
        </label>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={manejarSeleccionImagen}
          disabled={subiendoImagen || guardando}
          className="w-full rounded-lg border border-gray-300 p-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100 disabled:opacity-50"
        />

        <p className="mt-1 text-xs text-gray-500">
          Formatos JPG, PNG o WEBP. Tamaño máximo: 5 MB.
        </p>

        {subiendoImagen && (
          <p className="mt-3 text-sm font-medium text-emerald-700">
            Subiendo imagen a Cloudinary...
          </p>
        )}

        {errorImagen && (
          <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {errorImagen}
          </p>
        )}

        {formulario.imagen && (
          <div className="mt-4">
            <p className="mb-2 text-sm font-medium text-gray-700">
              Vista previa
            </p>

            <div className="relative max-w-sm overflow-hidden rounded-xl border border-gray-200">
              <img
                src={formulario.imagen}
                alt="Vista previa del servicio"
                className="h-48 w-full object-cover"
              />

              <button
                type="button"
                onClick={quitarImagen}
                disabled={subiendoImagen || guardando}
                className="absolute right-2 top-2 rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                Quitar imagen
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ======================================
          BOTONES
      ====================================== */}

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={onCerrar}
          disabled={guardando || subiendoImagen}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-gray-700 hover:bg-gray-100 disabled:opacity-50"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={guardando || subiendoImagen}
          className="rounded-lg bg-emerald-700 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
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
