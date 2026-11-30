
import { useState } from "react";

import {
  FaEnvelope,
  FaCompass,
  FaLandmark,
  FaLeaf,
  FaPaperPlane,
  FaEarthAmericas,
  FaHeart,
  FaMapLocationDot,
  FaCircleCheck,
} from "react-icons/fa6";

import { crearMensajeAPI } from "../services/mensajeService";
import { obtenerSesion } from "../services/authService";

function Nosotros() {
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [asunto, setAsunto] = useState("");
  const [contenido, setContenido] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");

  const sesion = obtenerSesion();
  const estaAutenticado = Boolean(sesion?.usuario);

  // ENVIAR MENSAJE
  const manejarEnvio = async (e) => {
    e.preventDefault();

    if (!estaAutenticado) {
      setError("Debes iniciar sesión para enviarnos un mensaje.");
      return;
    }

    try {
      setEnviando(true);
      setError("");
      setExito("");

      await crearMensajeAPI({
        asunto: asunto.trim(),
        contenido: contenido.trim(),
      });

      setAsunto("");
      setContenido("");

      setExito(
        "¡Tu mensaje fue enviado correctamente! Podrás consultar nuestra respuesta en la sección Mis mensajes de tu perfil."
      );
    } catch (err) {
      setError(err.message || "No fue posible enviar tu mensaje.");
    } finally {
      setEnviando(false);
    }
  };

  const caracteristicas = [
    {
      icono: <FaCompass />,
      titulo: "Destinos por descubrir",
      descripcion:
        "Conoce lugares increíbles y explora la diversidad de los destinos turísticos de Colombia.",
    },
    {
      icono: <FaLeaf />,
      titulo: "Naturaleza y aventura",
      descripcion:
        "Descubre montañas, playas, ríos, selvas y paisajes que hacen único a nuestro país.",
    },
    {
      icono: <FaLandmark />,
      titulo: "Cultura y tradición",
      descripcion:
        "Acércate a las costumbres, la gastronomía, la historia y las tradiciones colombianas.",
    },
  ];

  return (
    <main className="bg-slate-50">
      {/* ENCABEZADO */}
      <section className="relative overflow-hidden bg-emerald-900 px-6 py-20 text-center text-white">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-yellow-400/10" />
        <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-blue-400/10" />

        <div className="relative mx-auto flex max-w-4xl flex-col gap-5">
          <span className="text-sm font-semibold uppercase tracking-[0.25em] text-yellow-300">
            Conoce Azyra Colombia
          </span>

          <h1 className="!m-0 text-4xl font-bold md:text-6xl">
            Un país. Mil maravillas.
            <span className="block text-yellow-300">
              Infinitas historias.
            </span>
          </h1>

          <p className="mx-auto !m-0 max-w-2xl text-lg leading-relaxed text-emerald-100">
            Somos un espacio para descubrir la riqueza turística de Colombia,
            explorar sus destinos y conectar con experiencias que hacen
            inolvidable cada viaje.
          </p>
        </div>
      </section>

      {/* QUIÉNES SOMOS */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 lg:grid-cols-2">
        <div className="space-y-5">
          <span className="text-sm font-bold uppercase tracking-widest text-emerald-700">
            Nuestra esencia
          </span>

          <h2 className="!m-0 text-3xl font-bold text-emerald-950 md:text-4xl">
            Colombia tiene mucho por contar. ¡Vamos a descubrirla!
          </h2>

          <p className="leading-7 text-gray-600">
            Azyra Colombia es una plataforma orientada a promover el turismo
            nacional. Queremos acercar a los viajeros a la diversidad de
            nuestro territorio y facilitar el descubrimiento de lugares,
            servicios y eventos turísticos.
          </p>

          <p className="leading-7 text-gray-600">
            Desde los paisajes naturales hasta los destinos llenos de historia
            y cultura, creemos que cada rincón de Colombia tiene algo especial
            que compartir.
          </p>

          <div className="flex items-center gap-3 rounded-xl border-l-4 border-yellow-400 bg-white p-4 shadow-sm">
            <FaHeart className="shrink-0 text-2xl text-red-500" />
            <p className="!m-0 text-sm font-medium text-gray-700">
              Nuestro propósito es invitarte a conocer, disfrutar y valorar
              la riqueza de Colombia.
            </p>
          </div>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-3xl shadow-xl">
            <img
              src="https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=1000"
              alt="Paisaje de montaña y naturaleza"
              className="h-[350px] w-full object-cover md:h-[420px]"
              loading="lazy"
            />
          </div>

          <div className="absolute -bottom-5 -left-3 rounded-2xl bg-white p-5 shadow-lg sm:-left-5">
            <div className="flex items-center gap-3">
              <FaEarthAmericas className="text-3xl text-emerald-700" />
              <div>
                <p className="!m-0 font-bold text-emerald-950">
                  Turismo nacional
                </p>
                <p className="!m-0 text-sm text-gray-500">
                  Colombia de principio a fin
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUÉ ENCONTRARÁS */}
      <section className="bg-white px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-emerald-700">
              Vive la experiencia
            </span>

            <h2 className="mt-3 text-3xl font-bold text-emerald-950">
              Mucho más por descubrir
            </h2>

            <p className="mt-3 leading-7 text-gray-600">
              Queremos que encuentres inspiración para conocer la variedad
              de experiencias que ofrece nuestro país.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {caracteristicas.map((item) => (
              <article
                key={item.titulo}
                className="flex flex-col items-center gap-4 rounded-2xl border border-gray-100 bg-slate-50 p-7 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-3xl text-emerald-700">
                  {item.icono}
                </span>

                <h3 className="!m-0 text-xl font-bold text-emerald-950">
                  {item.titulo}
                </h3>

                <p className="!m-0 leading-6 text-gray-600">
                  {item.descripcion}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* COBERTURA NACIONAL */}
      <section className="bg-emerald-950 px-6 py-16 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-2">
          <div className="space-y-4">
            <span className="text-sm font-bold uppercase tracking-widest text-yellow-300">
              Un destino, miles de posibilidades
            </span>

            <h2 className="!m-0 text-3xl font-bold md:text-4xl">
              Colombia es nuestro destino.
            </h2>

            <p className="leading-7 text-emerald-100">
              Azyra Colombia tiene una visión nacional. Queremos destacar
              destinos turísticos de las diferentes regiones del país y
              acercar a los viajeros a nuevas experiencias.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
            <FaMapLocationDot className="mb-5 text-6xl text-yellow-300" />

            <h3 className="!m-0 text-2xl font-bold">
              De norte a sur, de este a oeste
            </h3>

            <p className="mt-3 !mb-0 max-w-md leading-6 text-emerald-100">
              Cada región tiene paisajes, sabores, tradiciones e historias
              esperando ser descubiertas.
            </p>
          </div>
        </div>
      </section>

      {/* SUGERENCIAS O DUDAS */}
      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="rounded-3xl border border-gray-100 bg-white p-7 shadow-md md:p-10">
          <div className="mx-auto max-w-2xl text-center">
            <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-3xl text-emerald-700">
              <FaPaperPlane />
            </span>

            <span className="text-sm font-bold uppercase tracking-widest text-emerald-700">
              Queremos escucharte
            </span>

            <h2 className="mt-3 text-3xl font-bold text-emerald-950">
              Sugerencias o dudas
            </h2>

            <p className="mt-4 leading-7 text-gray-600">
              ¿Tienes alguna inquietud, sugerencia o idea para mejorar
              tu experiencia en Azyra Colombia? Nos encantaría conocerte
              y ayudarte.
            </p>

            <button
              type="button"
              onClick={() => {
                setMostrarFormulario(!mostrarFormulario);
                setError("");
                setExito("");
              }}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-7 py-3 font-semibold text-white transition hover:bg-emerald-800"
            >
              <FaEnvelope />
              {mostrarFormulario ? "Cerrar formulario" : "Escríbenos"}
            </button>
          </div>

          {/* FORMULARIO */}
          {mostrarFormulario && (
            <div className="mx-auto mt-8 max-w-2xl border-t border-gray-100 pt-8">
              {!estaAutenticado ? (
                <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-5 text-center">
                  <p className="font-semibold text-yellow-900">
                    Necesitas iniciar sesión.
                  </p>

                  <p className="mt-2 text-sm text-yellow-800">
                    Para enviarnos un mensaje debes ingresar a tu cuenta.
                    Así podremos guardar tu conversación y mostrarte
                    nuestras respuestas en tu perfil.
                  </p>
                </div>
              ) : (
                <form onSubmit={manejarEnvio} className="space-y-5">
                  <div>
                    <label
                      htmlFor="asunto-mensaje"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Asunto
                    </label>

                    <input
                      id="asunto-mensaje"
                      type="text"
                      value={asunto}
                      onChange={(e) => setAsunto(e.target.value)}
                      minLength={3}
                      maxLength={100}
                      required
                      placeholder="¿Sobre qué deseas escribirnos?"
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contenido-mensaje"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Tu mensaje
                    </label>

                    <textarea
                      id="contenido-mensaje"
                      value={contenido}
                      onChange={(e) => setContenido(e.target.value)}
                      minLength={10}
                      maxLength={3000}
                      rows={5}
                      required
                      placeholder="Cuéntanos tus dudas, sugerencias o comentarios..."
                      className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                    />

                    <p className="mt-1 text-right text-xs text-gray-400">
                      {contenido.length}/3000 caracteres
                    </p>
                  </div>

                  {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      {error}
                    </div>
                  )}

                  {exito && (
                    <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                      <FaCircleCheck className="mt-0.5 shrink-0" />
                      <p className="!m-0">{exito}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={enviando}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <FaPaperPlane />
                    {enviando ? "Enviando mensaje..." : "Enviar mensaje"}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Nosotros;
