
import { Link } from "react-router-dom";

import {
  FaEnvelope,
  FaPhone,
  FaLocationDot,
  FaFacebookF,
  FaInstagram,
  FaWhatsapp,
  FaAngleRight,
} from "react-icons/fa6";

const claseTitulo =
  "text-lg font-bold !m-0 pb-[0.5rem] border-b-2 border-amber-400 inline-block text-white";

const claseEnlace =
  "inline-flex items-center gap-[0.5rem] !text-emerald-100 !no-underline hover:!text-amber-300 hover:translate-x-1 transition";

const claseRed =
  "w-[2.5rem] h-[2.5rem] rounded-full bg-emerald-800 flex items-center justify-center !text-white !no-underline hover:bg-amber-400 hover:!text-emerald-950 hover:-translate-y-1 transition";

const claseFila =
  "flex items-center gap-[0.75rem] text-sm !text-emerald-100";

const claseIcono =
  "w-[2.25rem] h-[2.25rem] shrink-0 rounded-full bg-emerald-800 flex items-center justify-center text-amber-300 text-sm";

const Footer = () => {
  return (
    <footer className="bg-emerald-950 text-white mt-[4rem] border-t-4 border-amber-400">

      <div className="max-w-7xl mx-auto px-[1.5rem] sm:px-[2.5rem] py-[3.5rem] grid gap-[2.5rem] sm:grid-cols-2 lg:grid-cols-4 items-start">

        {/* MARCA Y REDES */}
        <div className="flex flex-col gap-[1.25rem]">

          <div className="flex flex-col items-start gap-2">
            <h3 className="!m-0 text-2xl font-bold text-white">
              Azyra Colombia
            </h3>

            <span className="text-xs font-semibold text-amber-300">
              Un país. Mil maravillas. Infinitas historias.
            </span>
          </div>

          <p className="!m-0 text-emerald-100 text-sm leading-relaxed">
            Explora Colombia, descubre sus destinos, conoce su riqueza
            cultural y natural, y vive experiencias inolvidables.
            ¡Tu próxima aventura comienza aquí!
          </p>

          <div className="flex gap-[0.75rem]">
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className={claseRed}
            >
              <FaFacebookF />
            </a>

            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className={claseRed}
            >
              <FaInstagram />
            </a>

            <a
              href="https://wa.me/"
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className={claseRed}
            >
              <FaWhatsapp />
            </a>
          </div>
        </div>

        {/* ENLACES */}
        <div className="flex flex-col gap-[1.5rem]">
          <div>
            <h4 className={claseTitulo}>Explora Azyra</h4>
          </div>

          <ul className="list-none !p-0 !m-0 flex flex-col gap-[0.75rem]">
            <li>
              <Link to="/" className={claseEnlace}>
                <FaAngleRight className="text-amber-400" />
                Inicio
              </Link>
            </li>

            <li>
              <Link to="/nosotros" className={claseEnlace}>
                <FaAngleRight className="text-amber-400" />
                Nosotros
              </Link>
            </li>

            <li>
              <Link to="/servicios" className={claseEnlace}>
                <FaAngleRight className="text-amber-400" />
                Servicios
              </Link>
            </li>

            <li>
              <Link to="/eventos" className={claseEnlace}>
                <FaAngleRight className="text-amber-400" />
                Eventos
              </Link>
            </li>

            <li>
              <Link to="/contacto" className={claseEnlace}>
                <FaAngleRight className="text-amber-400" />
                Contacto
              </Link>
            </li>
          </ul>
        </div>

        {/* CONTACTO */}
        <div className="flex flex-col gap-[1.5rem]">
          <div>
            <h4 className={claseTitulo}>Contáctanos</h4>
          </div>

          <ul className="list-none !p-0 !m-0 flex flex-col gap-[1rem]">
            <li className={claseFila}>
              <span className={claseIcono}>
                <FaEnvelope />
              </span>
              <span>Correo próximamente</span>
            </li>

            <li className={claseFila}>
              <span className={claseIcono}>
                <FaPhone />
              </span>
              <span>Teléfono próximamente</span>
            </li>

            <li className={claseFila}>
              <span className={claseIcono}>
                <FaLocationDot />
              </span>
              <span>Colombia</span>
            </li>
          </ul>
        </div>

        {/* MAPA */}
        <div className="flex flex-col gap-[1.5rem]">
          <div>
            <h4 className={claseTitulo}>Descubre Colombia</h4>
          </div>

          <iframe
            title="Mapa de Colombia"
            src="https://maps.google.com/maps?q=Colombia&t=&z=5&ie=UTF8&iwloc=&output=embed"
            className="w-full h-[11rem] rounded-xl border-0 shadow-lg"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>

          <p className="!m-0 text-xs leading-relaxed text-emerald-200">
            Recorre cada rincón de nuestro país y encuentra tu próximo destino.
          </p>
        </div>

      </div>

      {/* DERECHOS RESERVADOS */}
      <div className="bg-black/30">
        <div className="max-w-7xl mx-auto px-[1.5rem] py-[1.25rem] flex flex-col sm:flex-row items-center justify-between gap-[0.5rem] text-xs sm:text-sm text-emerald-100">

          <p className="!m-0 text-center">
            © {new Date().getFullYear()} Azyra Colombia. Todos los derechos reservados.
          </p>

          <p className="!m-0 text-center sm:text-right">
            Un país. Mil maravillas. Infinitas historias.
          </p>

        </div>
      </div>

    </footer>
  );
};

export default Footer;
