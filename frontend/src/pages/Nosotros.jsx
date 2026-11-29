import {
  FaLeaf,
  FaBullseye,
  FaEye,
  FaHeart,
  FaImages,
  FaTree,
  FaUsers,
  FaSeedling,
} from "react-icons/fa6";

const numeros = [
  { icono: <FaImages />, valor: "10", texto: "Paisajes en la galería" },
  { icono: <FaTree />, valor: "100%", texto: "Naturaleza" },
  { icono: <FaUsers />, valor: "Todos", texto: "Una galería para todos" },
];

const valores = [
  {
    icono: <FaLeaf />,
    titulo: "Respeto",
    texto: "Valoramos cada espacio natural y su biodiversidad.",
  },
  {
    icono: <FaSeedling />,
    titulo: "Conservación",
    texto: "Promovemos el cuidado del planeta para las futuras generaciones.",
  },
  {
    icono: <FaHeart />,
    titulo: "Inspiración",
    texto: "Compartimos paisajes que despiertan admiración y calma.",
  },
];

const Nosotros = () => {
  return (
    <main className="bg-slate-50">

      {/* ENCABEZADO */}
      <section className="bg-emerald-800 text-white text-center py-[4.5rem] px-[1.5rem]">
        <div className="max-w-3xl mx-auto flex flex-col gap-[0.75rem]">
          <span className="text-emerald-300 text-sm font-semibold uppercase tracking-widest">
            Conócenos
          </span>
          <h1 className="text-4xl md:text-5xl font-bold !m-0">
            ¿Quiénes somos?
          </h1>
          <p className="text-emerald-100 text-lg leading-relaxed !m-0">
            Somos una galería dedicada a compartir la belleza, diversidad y
            riqueza de los paisajes naturales.
          </p>
        </div>
      </section>

      {/* NUESTRA HISTORIA */}
      <section className="max-w-6xl mx-auto px-[1.5rem] py-[4rem]">
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-[1rem]">
          <span className="w-[4rem] h-[4rem] rounded-full bg-emerald-100 text-emerald-600 text-3xl flex items-center justify-center">
            <FaLeaf />
          </span>
          <h2 className="text-3xl font-bold text-emerald-950 !m-0">
            Nuestra historia
          </h2>
          <p className="text-gray-600 text-lg leading-relaxed !m-0">
            Nacimos con el propósito de ofrecer un espacio donde las personas
            puedan explorar y apreciar diferentes escenarios naturales. A
            través de nuestra galería buscamos despertar admiración por la
            naturaleza y fomentar su conservación.
          </p>
        </div>
      </section>

      {/* NÚMEROS */}
      <section className="bg-emerald-900 text-white py-[3rem] px-[1.5rem]">
        <div className="max-w-5xl mx-auto grid gap-[2rem] md:grid-cols-3 text-center">
          {numeros.map((n) => (
            <div key={n.texto} className="flex flex-col items-center gap-[0.5rem]">
              <span className="text-3xl text-emerald-300">{n.icono}</span>
              <span className="text-4xl font-bold">{n.valor}</span>
              <span className="text-emerald-100 text-sm">{n.texto}</span>
            </div>
          ))}
        </div>
      </section>

      {/* MISIÓN Y VISIÓN */}
      <section className="max-w-6xl mx-auto px-[1.5rem] py-[4rem]">
        <div className="grid gap-[2rem] md:grid-cols-2">

          <article className="bg-white rounded-2xl shadow-md p-[2rem] border-t-4 border-emerald-500 flex flex-col gap-[1rem] hover:-translate-y-1 hover:shadow-xl transition">
            <div className="flex items-center gap-[1rem]">
              <span className="w-[3.25rem] h-[3.25rem] shrink-0 rounded-xl bg-emerald-100 text-emerald-600 text-2xl flex items-center justify-center">
                <FaBullseye />
              </span>
              <h2 className="text-2xl font-bold text-emerald-900 !m-0">
                Nuestra misión
              </h2>
            </div>
            <p className="text-gray-600 leading-relaxed !m-0">
              Ofrecer una visión diferente de la naturaleza, compartiendo
              paisajes que inspiren a las personas a conocer, valorar y
              proteger nuestro entorno natural.
            </p>
          </article>

          <article className="bg-white rounded-2xl shadow-md p-[2rem] border-t-4 border-emerald-500 flex flex-col gap-[1rem] hover:-translate-y-1 hover:shadow-xl transition">
            <div className="flex items-center gap-[1rem]">
              <span className="w-[3.25rem] h-[3.25rem] shrink-0 rounded-xl bg-emerald-100 text-emerald-600 text-2xl flex items-center justify-center">
                <FaEye />
              </span>
              <h2 className="text-2xl font-bold text-emerald-900 !m-0">
                Nuestra visión
              </h2>
            </div>
            <p className="text-gray-600 leading-relaxed !m-0">
              Ser una galería reconocida por promover el aprecio por los
              paisajes naturales y contribuir a crear conciencia sobre la
              conservación del medio ambiente.
            </p>
          </article>

        </div>
      </section>

      {/* VALORES */}
      <section className="bg-emerald-100 py-[4rem] px-[1.5rem]">
        <div className="max-w-5xl mx-auto flex flex-col gap-[2.5rem]">
          <div className="text-center max-w-3xl mx-auto flex flex-col gap-[0.75rem]">
            <h2 className="text-3xl font-bold text-emerald-950 !m-0">
              Lo que nos inspira
            </h2>
            <p className="text-gray-700 text-lg leading-relaxed !m-0">
              Creemos en la importancia de valorar cada espacio natural,
              respetar la biodiversidad y cuidar nuestro planeta.
            </p>
          </div>

          <div className="grid gap-[1.5rem] md:grid-cols-3">
            {valores.map((v) => (
              <div
                key={v.titulo}
                className="bg-white rounded-2xl p-[1.75rem] text-center flex flex-col items-center gap-[0.75rem] shadow-sm"
              >
                <span className="w-[3.5rem] h-[3.5rem] rounded-full bg-emerald-100 text-emerald-600 text-2xl flex items-center justify-center">
                  {v.icono}
                </span>
                <h3 className="text-xl font-bold text-emerald-900 !m-0">
                  {v.titulo}
                </h3>
                <p className="text-gray-600 text-sm !m-0">{v.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </main>
  );
};

export default Nosotros;