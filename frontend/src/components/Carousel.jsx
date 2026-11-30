
import { useEffect, useState } from "react";

import {
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa6";

import imagen1 from "../assets/images/imagen1.jpg";
import imagen2 from "../assets/images/imagen2.jpg";
import imagen3 from "../assets/images/imagen3.jpg";
import imagen4 from "../assets/images/imagen4.jpg";
import imagen5 from "../assets/images/imagen5.jpg";
import imagen6 from "../assets/images/imagen6.jpg";
import imagen7 from "../assets/images/imagen7.jpg";
import imagen8 from "../assets/images/imagen8.jpg";
import imagen9 from "../assets/images/imagen9.jpg";
import imagen10 from "../assets/images/imagen10.jpg";

const images = [
  {
    id: 1,
    image: imagen1,
    title: "La magia de los paisajes colombianos",
    description:
      "Descubre escenarios llenos de color y vida que reflejan la riqueza natural de Colombia.",
  },
  {
    id: 2,
    image: imagen2,
    title: "Colombia, tierra de flores",
    description:
      "Déjate sorprender por la belleza de nuestra flora y la diversidad de nuestros paisajes.",
  },
  {
    id: 3,
    image: imagen3,
    title: "Aventura entre cascadas",
    description:
      "Explora rincones naturales donde el agua y la vegetación crean escenarios extraordinarios.",
  },
  {
    id: 4,
    image: imagen4,
    title: "El encanto del Caribe colombiano",
    description:
      "Disfruta de playas, palmeras y paisajes tropicales que invitan a vivir experiencias inolvidables.",
  },
  {
    id: 5,
    image: imagen5,
    title: "Montañas que inspiran",
    description:
      "Admira la grandeza de las montañas y la tranquilidad de los paisajes que ofrece nuestro país.",
  },
  {
    id: 6,
    image: imagen6,
    title: "Naturaleza en cada rincón",
    description:
      "Descubre la armonía de los ríos, las flores y los escenarios naturales colombianos.",
  },
  {
    id: 7,
    image: imagen7,
    title: "La riqueza de nuestros bosques",
    description:
      "Conecta con la naturaleza y conoce la biodiversidad que hace único a nuestro territorio.",
  },
  {
    id: 8,
    image: imagen8,
    title: "Caminos por descubrir",
    description:
      "Recorre senderos rodeados de naturaleza y encuentra nuevos lugares para explorar.",
  },
  {
    id: 9,
    image: imagen9,
    title: "Entre montañas y aventuras",
    description:
      "Vive la emoción de descubrir paisajes que convierten cada recorrido en una experiencia especial.",
  },
  {
    id: 10,
    image: imagen10,
    title: "Un país lleno de maravillas",
    description:
      "Colombia te espera con paisajes extraordinarios, naturaleza y experiencias para recordar.",
  },
];

const Carousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const currentImage = images[currentIndex];

  const previousImage = () => {
    setCurrentIndex((previous) =>
      previous === 0 ? images.length - 1 : previous - 1
    );
  };

  const nextImage = () => {
    setCurrentIndex((previous) =>
      (previous + 1) % images.length
    );
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((previous) =>
        (previous + 1) % images.length
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="w-full mx-auto">

      {/* CARRUSEL */}
      <div className="relative w-full h-[260px] sm:h-[340px] lg:h-[420px] overflow-hidden rounded-2xl sm:rounded-3xl shadow-2xl bg-emerald-950">

        {/* IMAGEN */}
        <img
          src={currentImage.image}
          alt={currentImage.title}
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* INFORMACIÓN DE LA IMAGEN */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4 sm:p-6 md:p-8">

          <span className="text-amber-300 font-semibold text-[10px] sm:text-xs mb-1 tracking-wider">
            DESCUBRE COLOMBIA · {currentIndex + 1} DE {images.length}
          </span>

          <h3 className="text-white text-base sm:text-xl md:text-2xl font-bold mb-1">
            {currentImage.title}
          </h3>

          <p className="text-white/90 text-[11px] sm:text-xs md:text-sm max-w-xl leading-relaxed">
            {currentImage.description}
          </p>

        </div>

        {/* FLECHA ANTERIOR */}
        <button
          onClick={previousImage}
          aria-label="Imagen anterior"
          className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 text-white text-xl sm:text-2xl md:text-3xl p-2 hover:text-amber-300 transition-all duration-300"
        >
          <FaChevronLeft />
        </button>

        {/* FLECHA SIGUIENTE */}
        <button
          onClick={nextImage}
          aria-label="Imagen siguiente"
          className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 text-white text-xl sm:text-2xl md:text-3xl p-2 hover:text-amber-300 transition-all duration-300"
        >
          <FaChevronRight />
        </button>

      </div>

      {/* INDICADORES */}
      <div className="flex justify-center items-center gap-2 mt-5 flex-wrap">
        {images.map((image, index) => (
          <button
            key={image.id}
            onClick={() => setCurrentIndex(index)}
            aria-label={`Mostrar imagen ${index + 1}`}
            aria-current={currentIndex === index ? "true" : undefined}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              currentIndex === index
                ? "w-9 bg-amber-400"
                : "w-2.5 bg-emerald-200 hover:bg-emerald-400"
            }`}
          />
        ))}
      </div>

      <p className="text-center text-gray-500 text-xs sm:text-sm mt-4">
        Descubre la diversidad y la belleza de Colombia.
      </p>

    </section>
  );
};

export default Carousel;
