
import { FaWhatsapp } from "react-icons/fa";

const WhatsAppButton = () => {
  const numero = "573000000000";
  const mensaje = "Hola, quisiera obtener más información sobre la galería de paisajes.";

  const enlace = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;

  return (
    <a
      href={enlace}
      target="_blank"
      rel="noreferrer"
      aria-label="Contactar por WhatsApp"
      className="fixed bottom-6 right-6 z-50 w-14 h-14
      rounded-full bg-green-500 text-white
      flex items-center justify-center text-3xl
      shadow-lg hover:bg-green-600 hover:scale-110
      transition-all duration-300 no-underline"
    >
      <FaWhatsapp />
    </a>
  );
};

export default WhatsAppButton;
