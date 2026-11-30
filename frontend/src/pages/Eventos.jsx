
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch } from "react-icons/fa";

import { listarEventosPublicosAPI } from "../services/eventoService";
import { consultarDisponibilidadEventoAPI } from "../services/reservaEventoService";

const formatearPrecio = (precio) =>
  Number(precio).toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });

const obtenerImagen = (evento) => {
  const imagen = evento.imagenes?.[0];

  if (typeof imagen === "string") return imagen;
  if (imagen?.url) return imagen.url;

  return evento.imagen || null;
};

function Eventos() {
  const navigate = useNavigate();

  const [eventos, setEventos] = useState([]);
  const [disponibilidades, setDisponibilidades] = useState({});
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Consultar disponibilidad de los eventos.
  const cargarDisponibilidades = useCallback(async (listaEventos) => {
    const resultados = await Promise.allSettled(
      listaEventos.map((evento) =>
        consultarDisponibilidadEventoAPI(evento.id)
      )
    );

    const nuevasDisponibilidades = {};

    resultados.forEach((resultado, indice) => {
      const eventoId = listaEventos[indice].id;

      if (resultado.status === "fulfilled") {
        nuevasDisponibilidades[eventoId] = resultado.value;
      }
    });

    setDisponibilidades((anteriores) => ({
      ...anteriores,
      ...nuevasDisponibilidades,
    }));
  }, []);

  // Cargar eventos públicos.
  const cargarEventos = useCallback(async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta = await listarEventosPublicosAPI();
      const lista = Array.isArray(respuesta) ? respuesta : [];

      setEventos(lista);
      setDisponibilidades({});

      await cargarDisponibilidades(lista);
    } catch (err) {
      console.error("Error cargando eventos:", err);

      setError(
        err.message ||
          "No fue posible cargar los eventos. Intenta nuevamente."
      );
    } finally {
      setCargando(false);
    }
  }, [cargarDisponibilidades]);

  // Cargar eventos al entrar.
  useEffect(() => {
    cargarEventos();
  }, [cargarEventos]);

  // Actualizar disponibilidad cada 30 segundos.
  useEffect(() => {
    if (eventos.length === 0) return;

    const intervalo = setInterval(() => {
      cargarDisponibilidades(eventos);
    }, 30000);

    return () => clearInterval(intervalo);
  }, [eventos, cargarDisponibilidades]);

  // Filtrar eventos.
  const eventosFiltrados = eventos.filter((evento) => {
    const termino = busqueda.trim().toLocaleLowerCase("es");

    const contenido = Object.entries(evento)
      .filter(([clave, valor]) => {
        if (valor === null || valor === undefined) return false;

        return ![
          "id",
          "imagenes",
          "imagen",
          "creado_en",
          "actualizado_en",
        ].includes(clave);
      })
      .map(([clave, valor]) => {
        if (typeof valor === "object") {
          return JSON.stringify(valor);
        }

        return String(valor);
      })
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
            Vive nuevas experiencias
          </p>

          <h1 className="mb-6 text-4xl font-extrabold tracking-tight md:text-6xl">
            Eventos turísticos
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-relaxed text-emerald-100 md:text-xl">
            Descubre eventos, celebraciones y experiencias
            turísticas en los diferentes destinos de Colombia.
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
                Cargando eventos...
              </p>
            </div>
          )}

          {/* ERROR */}
          {!cargando && error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-700 shadow-sm">
              <p>{error}</p>

              <button
                type="button"
                onClick={cargarEventos}
                className="mt-4 rounded-xl bg-emerald-900 px-5 py-2.5 font-semibold text-white transition hover:bg-emerald-800"
              >
                Reintentar
              </button>
            </div>
          )}

          {/* SIN EVENTOS */}
          {!cargando && !error && eventos.length === 0 && (
            <div className="rounded-3xl bg-white p-12 text-center shadow-sm">
              <p className="text-xl font-bold text-emerald-950">
                Actualmente no hay eventos disponibles.
              </p>

              <p className="mt-3 text-gray-600">
                Vuelve pronto para descubrir nuevas experiencias.
              </p>
            </div>
          )}

          {!cargando && !error && eventos.length > 0 && (
            <>
              {/* BUSCADOR */}
              <div className="mx-auto mb-12 max-w-2xl">
                <div className="relative">
                  <FaSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-emerald-700" />

                  <input
                    type="search"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder="Busca un evento, destino o experiencia..."
                    className="w-full rounded-2xl border border-emerald-100 bg-white py-4 pl-12 pr-5 text-gray-700 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                <p className="mt-4 text-center text-sm font-medium text-emerald-800">
                  {eventosFiltrados.length}{" "}
                  {eventosFiltrados.length === 1
                    ? "evento encontrado"
                    : "eventos encontrados"}
                </p>
              </div>

              {/* TÍTULO */}
              <div className="mb-10 text-center">
                <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-amber-600">
                  Descubre y participa
                </p>

                <h2 className="text-3xl font-extrabold tracking-tight text-emerald-950 md:text-4xl">
                  Próximas experiencias
                </h2>

                <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-gray-600">
                  Encuentra celebraciones y actividades para vivir
                  momentos inolvidables en Colombia.
                </p>
              </div>

              {/* RESULTADOS */}
              {eventosFiltrados.length === 0 ? (
                <div className="rounded-3xl bg-white p-12 text-center shadow-sm">
                  <p className="text-xl font-bold text-emerald-950">
                    No encontramos eventos.
                  </p>

                  <p className="mt-3 text-gray-600">
                    Intenta con otro destino, palabra o experiencia.
                  </p>
                </div>
              ) : (

                /* TARJETAS CON IMAGEN PANORÁMICA */
                <div className="grid grid-cols-1 justify-items-center gap-7 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">

                  {eventosFiltrados.map((evento) => {
                    const imagen = obtenerImagen(evento);

                    return (
                      <article
                        key={evento.id}
                        className="group flex w-full max-w-[440px] flex-col overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                      >

                        {/* IMAGEN ANCHA Y PANORÁMICA */}
                        <div className="relative aspect-[8/5] w-full overflow-hidden bg-[#DCE9DF]">
                          {imagen ? (
                            <img
                              src={imagen}
                              alt={evento.nombre}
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
                            {evento.nombre}
                          </h2>

                          {/* PRECIO Y MARCA */}
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-100 pt-2">
                            <div>
                              <p className="text-xs font-medium text-gray-500">
                                Precio por persona
                              </p>

                              <p className="text-lg font-extrabold text-emerald-700">
                                {formatearPrecio(evento.precio)}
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
                              navigate(`/eventos/${evento.id}`)
                            }
                            className="mt-3 w-full rounded-lg bg-emerald-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
                          >
                            Más información
                          </button>

                        </div>
                      </article>
                    );
                  })}

                </div>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default Eventos;
