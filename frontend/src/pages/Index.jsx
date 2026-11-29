
import { FaLeaf, FaCameraRetro, FaHeart } from "react-icons/fa6";
import Carousel from "../components/Carousel";

const tarjetas = [
  {
    icono: <FaCameraRetro />,
    titulo: "10 paisajes",
    texto: "Una selección de fotografías llenas de color y calma.",
  },
  {
    icono: <FaLeaf />,
    titulo: "Naturaleza",
    texto: "Bosques, montañas, flores y agua en cada escenario.",
  },
  {
    icono: <FaHeart />,
    titulo: "Para todos",
    texto: "Un espacio para inspirarte y disfrutar del mundo natural.",
  },
];

const claseBotonLleno =
  "px-[1.5rem] py-[0.75rem] rounded-lg bg-emerald-600 !text-white !no-underline font-semibold hover:bg-emerald-700 transition";

const Index = () => {
  return (
    <main className="bg-slate-50">
      {/* PORTADA: texto a un lado, carrusel al otro */}
      <section className="bg-emerald-50 py-[3rem] px-[1.5rem]">
        <div className="max-w-7xl mx-auto grid gap-[2.5rem] lg:grid-cols-2 items-center">
          <div className="flex flex-col gap-[1rem] text-center lg:text-left">
            <span className="text-sm font-semibold tracking-widest text-emerald-700 uppercase">
              Explora la naturaleza
            </span>

            <h1 className="text-4xl md:text-5xl font-bold text-emerald-900 !m-0">
              Bienvenidos a mi galería de paisajes
            </h1>

            <p className="text-lg text-gray-600 !m-0">
              Conoce nuestros paisajes hermosos y descubre la belleza de la
              naturaleza a través de cada imagen.
            </p>

            <div className="flex justify-center">
                <a href="#galeria" className={claseBotonLleno}>
                    Ver galería
                </a>
            </div>
            </div>

          <div id="galeria">
            <Carousel />
          </div>
        </div>
      </section>

      {/* TARJETAS */}
      <section className="max-w-6xl mx-auto px-[1.5rem] py-[3.5rem]">
        <div className="grid gap-[1.5rem] md:grid-cols-3">
          {tarjetas.map((t) => (
            <div
              key={t.titulo}
              className="bg-white rounded-2xl shadow-md p-[2rem] text-center flex flex-col items-center gap-[0.75rem] hover:-translate-y-1 hover:shadow-xl transition"
            >
              <span className="w-[3.5rem] h-[3.5rem] rounded-full bg-emerald-100 text-emerald-600 text-2xl flex items-center justify-center">
                {t.icono}
              </span>
              <h3 className="text-xl font-bold text-emerald-900 !m-0">
                {t.titulo}
              </h3>
              <p className="text-gray-600 !m-0">{t.texto}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TEXTO FINAL */}
      <section className="max-w-4xl mx-auto px-[1.5rem] pb-[4rem] text-center flex flex-col gap-[1rem]">
        <h2 className="text-3xl font-bold text-emerald-900 !m-0">
          La naturaleza en cada fotografía
        </h2>
        <p className="text-gray-600 leading-relaxed text-lg !m-0">
          Nuestra galería reúne paisajes que transmiten tranquilidad,
          inspiración y admiración por el mundo natural. Explora cada
          fotografía y déjate sorprender por sus colores y escenarios.
        </p>
      </section>
    </main>
  );
};

export default Index;