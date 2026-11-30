
import {
  FaCompass,
  FaMountainSun,
  FaLandmark,
  FaMapLocationDot,
  FaCalendarDays,
  FaArrowRight,
} from "react-icons/fa6";

import { Link } from "react-router-dom";
import Carousel from "../components/Carousel";

const tarjetas = [
  {
    icono: <FaMapLocationDot />,
    titulo: "Destinos increíbles",
    texto:
      "Descubre lugares fascinantes, desde playas paradisíacas hasta pueblos llenos de encanto.",
    color: "bg-emerald-100 text-emerald-800",
  },
  {
    icono: <FaMountainSun />,
    titulo: "Naturaleza y aventura",
    texto:
      "Explora montañas, selvas, ríos y paisajes que hacen de Colombia un país extraordinario.",
    color: "bg-amber-100 text-amber-700",
  },
  {
    icono: <FaLandmark />,
    titulo: "Cultura y tradición",
    texto:
      "Conoce nuestras raíces, celebra las tradiciones y descubre la diversidad cultural colombiana.",
    color: "bg-blue-100 text-blue-800",
  },
];

const claseBoton =
  "inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-amber-400 text-emerald-950 font-bold !no-underline hover:bg-amber-300 hover:-translate-y-1 transition-all shadow-md";

const Index = () => {
  return (
    <main className="bg-white">

      {/* PORTADA */}
      <section className="relative overflow-hidden bg-emerald-950 px-6 py-16 md:py-20">

        <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-800/40 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-800/20 rounded-full blur-3xl"></div>

        <div className="relative max-w-7xl mx-auto grid gap-12 lg:grid-cols-2 items-center">

          <div className="flex flex-col gap-6 text-center lg:text-left">

            <span className="inline-flex items-center justify-center lg:justify-start gap-2 text-sm font-bold tracking-widest text-amber-300 uppercase">
              <FaCompass />
              Descubre Colombia
            </span>

            <h1 className="text-4xl md:text-5xl xl:text-6xl font-extrabold text-white !m-0 leading-tight">
              Un país lleno de
              <span className="block text-amber-400">
                maravillas por descubrir
              </span>
            </h1>

            <p className="text-lg text-emerald-100 leading-relaxed !m-0 max-w-xl mx-auto lg:mx-0">
              Recorre Colombia, enamórate de sus paisajes, vive su cultura
              y encuentra experiencias inolvidables en cada destino.
            </p>

            <p className="text-sm font-semibold text-amber-300 !m-0">
              Un país. Mil maravillas. Infinitas historias.
            </p>

            <div className="flex justify-center pt-2">
              <Link
                to="/eventos"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-white/40 text-white font-semibold !no-underline hover:bg-white/10 transition"
              >
                <FaCalendarDays />
                  Ver eventos
              </Link>
            </div>
          </div>

          {/* CARRUSEL */}
          <div id="destinos" className="w-full min-w-0">
            <Carousel />
          </div>

        </div>
      </section>

      {/* TARJETAS */}
      <section className="max-w-7xl mx-auto px-6 py-16">

        <div className="text-center max-w-2xl mx-auto mb-12">

          <span className="text-sm font-bold tracking-widest text-emerald-700 uppercase">
            Vive la experiencia
          </span>

          <h2 className="text-3xl md:text-4xl font-extrabold text-emerald-950 !m-0 mt-3">
            Colombia tiene algo para ti
          </h2>

          <p className="text-gray-600 mt-4 leading-relaxed">
            Cada rincón de nuestro país guarda una historia, una tradición
            y una experiencia esperando por ti.
          </p>

          <div className="w-16 h-1 bg-amber-400 rounded-full mx-auto mt-5"></div>

        </div>

        <div className="grid gap-8 md:grid-cols-3">

          {tarjetas.map((tarjeta) => (
            <article
              key={tarjeta.titulo}
              className="bg-white rounded-2xl border border-gray-100 shadow-md p-8 text-center flex flex-col items-center gap-4 hover:-translate-y-2 hover:shadow-xl transition-all"
            >

              <span
                className={`w-16 h-16 rounded-2xl ${tarjeta.color} text-3xl flex items-center justify-center`}
              >
                {tarjeta.icono}
              </span>

              <h3 className="text-xl font-bold text-emerald-950 !m-0">
                {tarjeta.titulo}
              </h3>

              <p className="text-gray-600 leading-relaxed !m-0">
                {tarjeta.texto}
              </p>

            </article>
          ))}

        </div>
      </section>

      {/* SECCIÓN FINAL */}
      <section className="bg-[#DCE9DF] px-6 py-16">

        <div className="max-w-4xl mx-auto text-center flex flex-col items-center gap-5">

          <span className="text-amber-600 text-3xl">
            <FaMountainSun />
          </span>

          <h2 className="text-3xl md:text-4xl font-extrabold text-emerald-950 !m-0">
            Tu próxima aventura comienza aquí
          </h2>

          <p className="text-[#365B48] text-lg leading-relaxed !m-0">
            Colombia es diversidad, naturaleza, cultura y alegría.
            Déjate sorprender por todo lo que nuestro país tiene para ofrecer
            y comienza a escribir tu propia historia viajera.
          </p>

          <Link
            to="/servicios"
            className="inline-flex items-center justify-center gap-2 px-7 py-3 mt-3 rounded-lg bg-emerald-900 text-white font-bold !no-underline hover:bg-emerald-800 hover:-translate-y-1 transition-all shadow-md"
          >
            Descubre nuestros servicios
            <FaArrowRight />
          </Link>

        </div>
      </section>

    </main>
  );
};

export default Index;
