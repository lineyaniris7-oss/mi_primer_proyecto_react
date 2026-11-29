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
    title: "Paisajes de girasoles",
    description:
      "Un campo de girasoles bajo un cielo azul, representando la belleza de la naturaleza y la energía positiva.",
  },
  {
    id: 2,
    image: imagen2,
    title: "Paisajes de margaritas",
    description:
      "Un paisaje de margaritas bajo un cielo azul, representando la pureza.",
  },
  {
    id: 3,
    image: imagen3,
    title: "Paisaje de cascada y una cueva",
    description:
      "Una cascada que fluye hacia una cueva, simbolizando la fuerza y la serenidad de la naturaleza.",
  },
  {
    id: 4,
    image: imagen4,
    title: "Paisaje de playa y palmeras",
    description:
      "Un paisaje de playa con palmeras, representando la tranquilidad y el descanso.",
  },
  {
    id: 5,
    image: imagen5,
    title: "Paisaje de las montañas y un lago",
    description:
      "Un paisaje de montañas y un lago, representando la majestuosidad y la serenidad de la naturaleza.",
  },
  {
    id: 6,
    image: imagen6,
    title: "Paisaje de un campo de flores y un río",
    description:
      "Un paisaje de un campo de flores y un río, representando la vitalidad y la serenidad de la naturaleza.",
  },
  {
    id: 7,
    image: imagen7,
    title: "Paisaje de un bosque con un río",
    description:
      "Un paisaje de un bosque con un río, representando la vitalidad y la serenidad de la naturaleza.",
  },
  {
    id: 8,
    image: imagen8,
    title: "Paisaje de un bosque con un sendero",
    description:
      "Un paisaje de un bosque con un sendero, representando el camino hacia la serenidad y la naturaleza.",
  },
  {
    id: 9,
    image: imagen9,
    title: "Paisaje con bosque, sendero y montañas",
    description:
      "Un paisaje que representa la conexión entre la naturaleza y el camino hacia la serenidad.",
  },
  {
    id: 10,
    image: imagen10,
    title: "Paisaje de flores, montañas y un río",
    description:
      "Un paisaje que representa la vitalidad y la serenidad de la naturaleza.",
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
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent flex flex-col justify-end p-4 sm:p-6 md:p-8">

          <span className="text-emerald-300 font-semibold text-[10px] sm:text-xs mb-1">
            PAISAJE {currentIndex + 1} DE {images.length}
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
          className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 text-white text-xl sm:text-2xl md:text-3xl p-2 hover:text-emerald-300 transition-all duration-300"
        >
          <FaChevronLeft />
        </button>

        {/* FLECHA SIGUIENTE */}
        <button
          onClick={nextImage}
          aria-label="Imagen siguiente"
          className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 text-white text-xl sm:text-2xl md:text-3xl p-2 hover:text-emerald-300 transition-all duration-300"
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
                ? "w-9 bg-emerald-600"
                : "w-2.5 bg-emerald-200 hover:bg-emerald-400"
            }`}
          />
        ))}
      </div>

      <p className="text-center text-gray-500 text-xs sm:text-sm mt-4">
        Utiliza las flechas para explorar nuestros paisajes.
      </p>

    </section>
  );
};

export default Carousel;