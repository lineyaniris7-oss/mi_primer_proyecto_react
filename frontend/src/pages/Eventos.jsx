
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch } from "react-icons/fa";

import { listarEventosPublicosAPI } from "../services/eventoService";
import { consultarDisponibilidadEventoAPI } from "../services/reservaEventoService";

const formatearFecha = (fecha) => {
  if (!fecha) return "Fecha por confirmar";

  return new Date(`${fecha}T00:00:00`).toLocaleDateString(
    "es-CO",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );
};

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

  // Cargar eventos una sola vez al entrar.
  useEffect(() => {
    cargarEventos();
  }, [cargarEventos]);

  // Actualizar únicamente los cupos cada 30 segundos.
  useEffect(() => {
    if (eventos.length === 0) return;

    const intervalo = setInterval(() => {
      cargarDisponibilidades(eventos);
    }, 30000);

    return () => clearInterval(intervalo);
  }, [eventos, cargarDisponibilidades]);

  // Buscar eventos por cualquier dato relevante disponible.
  const eventosFiltrados = eventos.filter((evento) => {
    const termino = busqueda.trim().toLocaleLowerCase("es");

    const contenido = Object.entries(evento)
      .filter(([clave, valor]) => {
        if (valor === null || valor === undefined) return false;

        // Excluir datos técnicos y campos que no aportan a la búsqueda.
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
    <main className="min-h-screen bg-gray-50 px-4 py-12">
      <section className="mx-auto max-w-7xl">
        <div className="mb-10 text-center">
          <span className="font-semibold uppercase tracking-widest text-emerald-700">
            Vive nuevas experiencias
          </span>

          <h1 className="mt-3 text-3xl font-extrabold text-gray-900 md:text-4xl">
            Eventos turísticos
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-gray-600">
            Descubre eventos, celebraciones y experiencias
            turísticas en los diferentes destinos de Colombia.
          </p>
        </div>

        {cargando && (
          <div className="py-16 text-center">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-700" />

            <p className="mt-4 text-gray-600">
              Cargando eventos...
            </p>
          </div>
        )}

        {!cargando && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center text-red-700">
            {error}

            <button
              onClick={cargarEventos}
              className="ml-3 font-semibold underline"
            >
              Reintentar
            </button>
          </div>
        )}

        {!cargando && !error && eventos.length === 0 && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <p className="text-lg font-semibold text-gray-700">
              Actualmente no hay eventos disponibles.
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Vuelve pronto para descubrir nuevas experiencias.
            </p>
          </div>
        )}

        {!cargando && !error && eventos.length > 0 && (
          <>
            {/* Buscador */}
            <div className="mx-auto mb-10 max-w-2xl">
              <div className="relative">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                <input
                  type="search"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Busca cualquier evento, destino o experiencia..."
                  className="w-full rounded-2xl border border-gray-200 bg-white py-4 pl-12 pr-5 text-gray-700 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <p className="mt-3 text-center text-sm text-gray-500">
                {eventosFiltrados.length}{" "}
                {eventosFiltrados.length === 1
                  ? "evento encontrado"
                  : "eventos encontrados"}
              </p>
            </div>

            {eventosFiltrados.length === 0 ? (
              <div className="rounded-xl bg-white p-10 text-center shadow-sm">
                <p className="text-lg font-semibold text-gray-700">
                  No encontramos eventos.
                </p>

                <p className="mt-2 text-sm text-gray-500">
                  Intenta con otro destino, palabra o experiencia.
                </p>
              </div>
            ) : (
              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {eventosFiltrados.map((evento) => {
                  const disponibilidad = disponibilidades[evento.id];

                  const agotado =
                    disponibilidad?.agotado === true ||
                    disponibilidad?.cupos_disponibles <= 0;

                  const imagen = obtenerImagen(evento);

                  return (
                    <article
                      key={evento.id}
                      className="overflow-hidden rounded-2xl bg-white shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                    >
                      {imagen ? (
                        <img
                          src={imagen}
                          alt={evento.nombre}
                          className="h-52 w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-52 items-center justify-center bg-emerald-100">
                          <span className="text-5xl">🌄</span>
                        </div>
                      )}

                      <div className="p-6">
                        <span className="text-sm font-semibold text-emerald-700">
                          {formatearFecha(evento.fecha)}
                        </span>

                        <h2 className="mt-2 text-xl font-bold text-gray-900">
                          {evento.nombre}
                        </h2>

                        <p className="mt-3 line-clamp-3 min-h-[72px] text-sm leading-relaxed text-gray-600">
                          {evento.descripcion}
                        </p>

                        <div className="mt-5 border-t border-gray-100 pt-4">
                          <p className="text-xs text-gray-500">
                            Precio por persona
                          </p>

                          <p className="text-xl font-bold text-emerald-700">
                            {formatearPrecio(evento.precio)}
                          </p>

                          <div className="mt-4">
                            {!disponibilidad ? (
                              <span className="text-sm text-gray-500">
                                Consultando disponibilidad...
                              </span>
                            ) : agotado ? (
                              <span className="inline-flex rounded-full bg-red-100 px-4 py-2 text-sm font-semibold text-red-700">
                                Cupos agotados
                              </span>
                            ) : (
                              <span className="inline-flex rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800">
                                {disponibilidad.cupos_disponibles} cupos disponibles
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/eventos/${evento.id}`)
                          }
                          className="mt-5 w-full rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800"
                        >
                          Ver más información
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default Eventos;
