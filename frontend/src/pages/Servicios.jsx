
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

const formatearPrecio = (precio) =>
  Number(precio).toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });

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
    <main className="w-full overflow-hidden bg-white">

      {/* HERO */}
      <section className="relative overflow-hidden bg-emerald-950 px-6 py-20 text-center text-white md:py-24">
        <div className="relative z-10 mx-auto max-w-4xl">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-amber-400">
            Descubre Colombia
          </p>

          <h1 className="mb-6 text-4xl font-extrabold tracking-tight md:text-6xl">
            Nuestros servicios turísticos
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-relaxed text-emerald-100 md:text-xl">
            Explora nuestros destinos y experiencias en Colombia.
            Encuentra el servicio ideal para tu próxima aventura.
          </p>

          <p className="mt-8 text-lg font-semibold italic text-amber-400">
            Un país. Mil maravillas. Infinitas historias.
          </p>
        </div>

        <div className="absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-emerald-800/40 blur-2xl" />

        <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-amber-400/10 blur-2xl" />
      </section>

      {/* CONTENIDO */}
      <section className="bg-[#F5F8F5] px-5 py-14 md:px-8 md:py-16">
        <div className="mx-auto max-w-7xl">

          {/* CARGANDO */}
          {cargando && (
            <div className="rounded-3xl bg-white p-16 text-center shadow-sm">
              <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-700" />

              <p className="mt-5 font-medium text-emerald-900">
                Cargando servicios...
              </p>
            </div>
          )}

          {/* ERROR */}
          {!cargando && error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-700 shadow-sm">
              <p>{error}</p>
            </div>
          )}

          {/* SIN SERVICIOS */}
          {!cargando && !error && servicios.length === 0 && (
            <div className="rounded-3xl bg-white p-12 text-center shadow-sm">
              <p className="text-xl font-bold text-emerald-950">
                Actualmente no hay servicios disponibles.
              </p>

              <p className="mt-3 text-gray-600">
                Vuelve pronto para descubrir nuevas experiencias.
              </p>
            </div>
          )}

          {!cargando && !error && servicios.length > 0 && (
            <>
              {/* BUSCADOR */}
              <div className="mx-auto mb-12 max-w-2xl">
                <div className="relative">
                  <FaSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-emerald-700" />

                  <input
                    type="search"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder="Busca por destino, ciudad, categoría o experiencia..."
                    className="w-full rounded-2xl border border-emerald-100 bg-white py-4 pl-12 pr-5 text-gray-700 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                <p className="mt-4 text-center text-sm font-medium text-emerald-800">
                  {serviciosFiltrados.length}{" "}
                  {serviciosFiltrados.length === 1
                    ? "servicio encontrado"
                    : "servicios encontrados"}
                </p>
              </div>

              {/* TÍTULO */}
              <div className="mb-10 text-center">
                <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-amber-600">
                  Vive nuevas experiencias
                </p>

                <h2 className="text-3xl font-extrabold tracking-tight text-emerald-950 md:text-4xl">
                  Explora nuestros servicios
                </h2>

                <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-gray-600">
                  Encuentra experiencias para conocer y disfrutar la
                  diversidad de Colombia.
                </p>
              </div>

              {/* RESULTADOS */}
              {serviciosFiltrados.length === 0 ? (
                <div className="rounded-3xl bg-white p-12 text-center shadow-sm">
                  <p className="text-xl font-bold text-emerald-950">
                    No encontramos servicios.
                  </p>

                  <p className="mt-3 text-gray-600">
                    Intenta buscar otra ciudad, categoría o experiencia.
                  </p>
                </div>
              ) : (

                /* TARJETAS CON IMAGEN PANORÁMICA */
                <div className="grid grid-cols-1 justify-items-center gap-7 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">

                  {serviciosFiltrados.map((servicio) => (
                    <article
                      key={servicio.id}
                      className="group flex w-full max-w-[440px] flex-col overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                    >

                      {/* IMAGEN ANCHA Y PANORÁMICA */}
                      <div className="relative aspect-[8/5] w-full overflow-hidden bg-[#DCE9DF]">
                        {servicio.imagen ? (
                          <img
                            src={servicio.imagen}
                            alt={servicio.nombre}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <span className="text-5xl">🌄</span>
                          </div>
                        )}
                      </div>

                      {/* TEXTO COMPACTO */}
                      <div className="mx-auto flex w-full max-w-[390px] flex-col px-4 py-3">

                        {/* NOMBRE COMPLETO */}
                        <h2 className="break-words text-lg font-bold leading-snug text-emerald-950">
                          {servicio.nombre}
                        </h2>

                        {/* PRECIO Y MARCA */}
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-100 pt-2">
                          <div>
                            <p className="text-xs font-medium text-gray-500">
                              Precio
                            </p>

                            <p className="text-lg font-extrabold text-emerald-700">
                              {servicio.precio != null
                                ? formatearPrecio(servicio.precio)
                                : "Consultar"}
                            </p>
                          </div>

                          <span className="rounded-full bg-[#DCE9DF] px-3 py-1 text-xs font-semibold text-emerald-900">
                            Azyra Colombia
                          </span>
                        </div>

                        {/* BOTÓN */}
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/servicios/${servicio.id}`)
                          }
                          className="mt-3 w-full rounded-lg bg-emerald-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
                        >
                          Más información
                        </button>

                      </div>
                    </article>
                  ))}

                </div>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default Servicios;
