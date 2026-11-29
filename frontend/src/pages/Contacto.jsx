import {
  FaEnvelope,
  FaPhone,
  FaLocationDot,
  FaClock,
  FaPaperPlane,
  FaWhatsapp,
} from "react-icons/fa6";

const tarjetas = [
  {
    icono: <FaEnvelope />,
    titulo: "Correo",
    texto: "contacto@migaleria.com",
    enlace: "mailto:contacto@migaleria.com",
  },
  {
    icono: <FaPhone />,
    titulo: "Teléfono",
    texto: "+57 300 000 0000",
    enlace: "tel:+573000000000",
  },
  {
    icono: <FaLocationDot />,
    titulo: "Ubicación",
    texto: "Medellín, Antioquia, Colombia",
  },
  {
    icono: <FaClock />,
    titulo: "Horario",
    texto: "Lunes a viernes, 8:00 a. m. - 5:00 p. m.",
  },
];

const Contacto = () => {
  return (
    <main className="bg-slate-50">

      {/* ENCABEZADO */}
      <section className="bg-emerald-800 text-white text-center py-[4.5rem] px-[1.5rem]">
        <div className="max-w-3xl mx-auto flex flex-col gap-[0.75rem]">
          <span className="text-emerald-300 text-sm font-semibold uppercase tracking-widest">
            Estamos para ayudarte
          </span>
          <h1 className="text-4xl md:text-5xl font-bold !m-0">Contáctanos</h1>
          <p className="text-emerald-100 text-lg leading-relaxed !m-0">
            Nos gustaría conocer tus opiniones, resolver tus dudas y compartir
            contigo nuestra pasión por la naturaleza.
          </p>
        </div>
      </section>

      {/* TARJETAS DE INFORMACIÓN */}
      <section className="max-w-6xl mx-auto px-[1.5rem] py-[4rem]">
        <div className="grid gap-[1.5rem] sm:grid-cols-2 lg:grid-cols-4">
          {tarjetas.map((t) => {
            const contenido = (
              <>
                <span className="w-[3.5rem] h-[3.5rem] shrink-0 rounded-full bg-emerald-100 text-emerald-600 text-2xl flex items-center justify-center">
                  {t.icono}
                </span>
                <h3 className="text-lg font-bold !text-emerald-900 group-hover:!text-emerald-600 !m-0 transition">
                  {t.titulo}
                </h3>
                <p className="!text-gray-600 text-sm !m-0 break-words">
                  {t.texto}
                </p>
              </>
            );

            const clase =
              "group h-full bg-white rounded-2xl shadow-md p-[1.75rem] border-t-4 border-emerald-500 flex flex-col items-center text-center gap-[0.75rem] hover:-translate-y-1 hover:shadow-xl transition";

            return t.enlace ? (
              <a
                key={t.titulo}
                href={t.enlace}
                className={`${clase} !no-underline`}
              >
                {contenido}
              </a>
            ) : (
              <div key={t.titulo} className={clase}>
                {contenido}
              </div>
            );
          })}
        </div>
      </section>

      {/* ESCRÍBENOS + MAPA */}
      <section className="max-w-6xl mx-auto px-[1.5rem] pb-[4rem]">
        <div className="grid gap-[2rem] lg:grid-cols-2 items-stretch">

          <div className="bg-white rounded-2xl shadow-md p-[2.5rem] flex flex-col justify-center gap-[1.25rem]">
            <span className="w-[3.5rem] h-[3.5rem] rounded-xl bg-emerald-100 text-emerald-600 text-2xl flex items-center justify-center">
              <FaPaperPlane />
            </span>
            <h2 className="text-3xl font-bold text-emerald-950 !m-0">
              ¡Nos encantaría escucharte!
            </h2>
            <p className="text-gray-600 leading-relaxed !m-0">
              Si tienes alguna pregunta o deseas compartir una sugerencia,
              puedes comunicarte con nosotros por correo electrónico o por
              WhatsApp.
            </p>
            <div className="flex flex-wrap gap-[0.75rem]">
              <a
                href="mailto:contacto@migaleria.com"
                className="inline-flex items-center gap-[0.5rem] px-[1.5rem] py-[0.75rem] rounded-lg bg-emerald-600 !text-white !no-underline font-semibold hover:bg-emerald-700 transition"
              >
                <FaEnvelope /> Escríbenos
              </a>
              <a
                href="https://wa.me/573000000000"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-[0.5rem] px-[1.5rem] py-[0.75rem] rounded-lg border-2 border-emerald-600 !text-emerald-700 !no-underline font-semibold hover:bg-emerald-600 hover:!text-white transition"
              >
                <FaWhatsapp /> WhatsApp
              </a>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden shadow-md min-h-[18rem]">
            <iframe
              title="Ubicación en Medellín"
              src="https://maps.google.com/maps?q=Medellin%2C%20Colombia&t=&z=12&ie=UTF8&iwloc=&output=embed"
              className="w-full h-full min-h-[18rem] border-0"
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>

        </div>
      </section>
    </main>
  );
};

export default Contacto;