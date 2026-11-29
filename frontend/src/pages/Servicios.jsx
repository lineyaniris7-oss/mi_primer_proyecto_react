
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch } from "react-icons/fa";

import { listarServiciosPublicosAPI } from "../services/servicioService";

const obtenerServicios = (respuesta) => {
  if (Array.isArray(respuesta)) return respuesta;
  if (Array.isArray(respuesta?.data)) return respuesta.data;
  if (Array.isArray(respuesta?.servicios)) return respuesta.servicios;

  return [];
};

function Servicios() {
  const navigate = useNavigate();

  const [servicios, setServicios] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;

    const cargarServicios = async () => {
      try {
        setCargando(true);
        setError("");

        const respuesta = await listarServiciosPublicosAPI();

        if (activo) {
          setServicios(obtenerServicios(respuesta));
        }
      } catch (err) {
        console.error("Error cargando servicios:", err);

        if (activo) {
          setError(
            err.response?.data?.detail ||
              err.message ||
              "No fue posible cargar los servicios. Intenta nuevamente."
          );
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    cargarServicios();

    return () => {
      activo = false;
    };
  }, []);

  // Buscar servicios por nombre, descripción, categoría y ubicación.
  const serviciosFiltrados = servicios.filter((servicio) => {
    const termino = busqueda.trim().toLocaleLowerCase("es");

    const contenido = [
      servicio.nombre,
      servicio.descripcion,
      servicio.categoria,
      servicio.ciudad,
      servicio.departamento,
    ]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase("es");

    return contenido.includes(termino);
  });

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12">
      <section className="mx-auto max-w-7xl">
        <div className="mb-10 text-center">
          <span className="font-semibold uppercase tracking-widest text-emerald-700">
            Descubre Colombia
          </span>

          <h1 className="mt-3 text-3xl font-extrabold text-gray-900 md:text-4xl">
            Nuestros servicios turísticos
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-gray-600">
            Explora nuestros destinos y experiencias en Colombia.
            Encuentra el servicio ideal para tu próxima aventura.
          </p>
        </div>

        {/* Buscador */}
        {!cargando && !error && servicios.length > 0 && (
          <div className="mx-auto mb-10 max-w-2xl">
            <div className="relative">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

              <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Busca por destino, ciudad, categoría o experiencia..."
                className="w-full rounded-2xl border border-gray-200 bg-white py-4 pl-12 pr-5 text-gray-700 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <p className="mt-3 text-center text-sm text-gray-500">
              {serviciosFiltrados.length}{" "}
              {serviciosFiltrados.length === 1
                ? "servicio encontrado"
                : "servicios encontrados"}
            </p>
          </div>
        )}

        {cargando && (
          <div className="py-16 text-center">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-700" />

            <p className="mt-4 text-gray-600">
              Cargando servicios...
            </p>
          </div>
        )}

        {!cargando && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center text-red-700">
            {error}
          </div>
        )}

        {!cargando && !error && servicios.length === 0 && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <p className="text-lg font-semibold text-gray-700">
              Actualmente no hay servicios disponibles.
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Vuelve pronto para descubrir nuevas experiencias.
            </p>
          </div>
        )}

        {!cargando &&
          !error &&
          servicios.length > 0 &&
          serviciosFiltrados.length === 0 && (
            <div className="rounded-xl bg-white p-10 text-center shadow-sm">
              <p className="text-lg font-semibold text-gray-700">
                No encontramos servicios.
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Intenta buscar otra ciudad, categoría o experiencia.
              </p>
            </div>
          )}

        {!cargando &&
          !error &&
          serviciosFiltrados.length > 0 && (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {serviciosFiltrados.map((servicio) => (
                <article
                  key={servicio.id}
                  className="overflow-hidden rounded-2xl bg-white shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  {servicio.imagen ? (
                    <img
                      src={servicio.imagen}
                      alt={servicio.nombre}
                      className="h-52 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-52 items-center justify-center bg-emerald-100">
                      <span className="text-5xl">🌄</span>
                    </div>
                  )}

                  <div className="p-6">
                    <h2 className="text-xl font-bold text-gray-900">
                      {servicio.nombre}
                    </h2>

                    <p className="mt-3 line-clamp-3 min-h-[72px] text-sm leading-relaxed text-gray-600">
                      {servicio.descripcion ||
                        "Descubre esta experiencia turística en Colombia."}
                    </p>

                    {servicio.precio != null && (
                      <p className="mt-4 text-lg font-bold text-emerald-700">
                        ${Number(servicio.precio).toLocaleString("es-CO")}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/servicios/${servicio.id}`)
                      }
                      className="mt-5 w-full rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800"
                    >
                      Ver más información
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
      </section>
    </main>
  );
}

export default Servicios;
