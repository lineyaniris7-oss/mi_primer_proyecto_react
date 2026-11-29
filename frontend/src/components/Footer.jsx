import { Link } from "react-router-dom";
import {
  FaMountainSun,
  FaEnvelope,
  FaPhone,
  FaLocationDot,
  FaFacebookF,
  FaInstagram,
  FaWhatsapp,
  FaAngleRight,
} from "react-icons/fa6";

const claseTitulo =
  "text-lg font-bold !m-0 pb-[0.5rem] border-b-2 border-emerald-400 inline-block text-white";

const claseEnlace =
  "inline-flex items-center gap-[0.5rem] !text-emerald-100 !no-underline hover:!text-white hover:translate-x-1 transition";

const claseRed =
  "w-[2.5rem] h-[2.5rem] rounded-full bg-emerald-800 flex items-center justify-center !text-white !no-underline hover:bg-emerald-400 hover:!text-emerald-950 hover:-translate-y-1 transition";

const claseFila = "flex items-center gap-[0.75rem] text-sm !text-emerald-100";

const claseIcono =
  "w-[2.25rem] h-[2.25rem] shrink-0 rounded-full bg-emerald-800 flex items-center justify-center text-emerald-300 text-sm";

const Footer = () => {
  return (
    <footer className="bg-emerald-950 text-white mt-[4rem] border-t-4 border-emerald-400">
      <div className="max-w-7xl mx-auto px-[1.5rem] sm:px-[2.5rem] py-[3.5rem] grid gap-[2.5rem] sm:grid-cols-2 lg:grid-cols-4 items-start">

        {/* MARCA Y REDES */}
        <div className="flex flex-col gap-[1.25rem]">
          <div className="flex items-center gap-[0.75rem]">
            <span className="w-[2.75rem] h-[2.75rem] shrink-0 rounded-xl bg-emerald-500 flex items-center justify-center text-2xl text-white">
              <FaMountainSun />
            </span>
            <h3 className="text-lg font-bold !m-0 leading-tight">
              Mi galería de paisajes
            </h3>
          </div>

          <p className="!m-0 text-emerald-100 text-sm leading-relaxed">
            Descubre la belleza de la naturaleza a través de nuestra colección
            de paisajes. Un espacio para admirar, explorar y disfrutar.
          </p>

          <div className="flex gap-[0.75rem]">
            <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook" className={claseRed}>
              <FaFacebookF />
            </a>
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram" className={claseRed}>
              <FaInstagram />
            </a>
            <a href="https://wa.me/573000000000" target="_blank" rel="noreferrer" aria-label="WhatsApp" className={claseRed}>
              <FaWhatsapp />
            </a>
          </div>
        </div>

        {/* ENLACES */}
        <div className="flex flex-col gap-[1.5rem]">
          <div>
            <h4 className={claseTitulo}>Enlaces rápidos</h4>
          </div>
          <ul className="list-none !p-0 !m-0 flex flex-col gap-[0.75rem]">
            <li>
              <Link to="/" className={claseEnlace}>
                <FaAngleRight className="text-emerald-400" /> Inicio
              </Link>
            </li>
            <li>
              <Link to="/nosotros" className={claseEnlace}>
                <FaAngleRight className="text-emerald-400" /> Nosotros
              </Link>
            </li>
            <li>
              <Link to="/contacto" className={claseEnlace}>
                <FaAngleRight className="text-emerald-400" /> Contacto
              </Link>
            </li>
            <li>
              <Link to="/login" className={claseEnlace}>
                <FaAngleRight className="text-emerald-400" /> Iniciar sesión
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
              <span className={claseIcono}><FaEnvelope /></span>
              contacto@migaleria.com
            </li>
            <li className={claseFila}>
              <span className={claseIcono}><FaPhone /></span>
              +57 300 000 0000
            </li>
            <li className={claseFila}>
              <span className={claseIcono}><FaLocationDot /></span>
              Medellín, Colombia
            </li>
          </ul>
        </div>

        {/* MAPA */}
        <div className="flex flex-col gap-[1.5rem]">
          <div>
            <h4 className={claseTitulo}>Nuestra ubicación</h4>
          </div>
          <iframe
            title="Ubicación en Medellín"
            src="https://maps.google.com/maps?q=Medellin%2C%20Colombia&t=&z=12&ie=UTF8&iwloc=&output=embed"
            className="w-full h-[11rem] rounded-xl border-0 shadow-lg"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
      </div>

      {/* DERECHOS RESERVADOS */}
      <div className="bg-black/30">
        <div className="max-w-7xl mx-auto px-[1.5rem] py-[1.25rem] flex flex-col sm:flex-row items-center justify-between gap-[0.5rem] text-xs sm:text-sm text-emerald-100">
          <p className="!m-0">
            © {new Date().getFullYear()} Mi galería de paisajes. Todos los
            derechos reservados.
          </p>
          <p className="!m-0 text-center sm:text-right">
            Las imágenes y contenidos son propiedad de sus respectivos autores.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;