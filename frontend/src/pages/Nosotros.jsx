
import { Link } from "react-router-dom";
import {
  FaLeaf,
  FaBullseye,
  FaEye,
  FaHeart,
  FaTree,
  FaUsers,
  FaSeedling,
} from "react-icons/fa6";

const numeros = [
  {
    icono: <FaHeart />,
    valor: "1",
    texto: "País por descubrir",
  },
  {
    icono: <FaTree />,
    valor: "6",
    texto: "Regiones naturales",
  },
  {
    icono: <FaUsers />,
    valor: "32",
    texto: "Departamentos por explorar",
  },
];

const valores = [
  {
    icono: <FaHeart />,
    titulo: "Amor por Colombia",
    descripcion:
      "Promovemos el reconocimiento y la valoración de la riqueza natural, cultural y turística de nuestro país.",
  },
  {
    icono: <FaSeedling />,
    titulo: "Sostenibilidad",
    descripcion:
      "Fomentamos un turismo responsable que respete el medioambiente y las comunidades locales.",
  },
  {
    icono: <FaLeaf />,
    titulo: "Hospitalidad",
    descripcion:
      "Creemos en la calidez, amabilidad y diversidad que hacen de Colombia un destino especial.",
  },
];

export default function Nosotros() {
  return (
    <main className="w-full overflow-hidden bg-white">
      {/* HERO */}
      <section className="relative bg-emerald-950 px-6 py-20 text-center text-white md:py-28">
        <div className="mx-auto max-w-4xl">
          <p className="mb-4 font-semibold uppercase tracking-[0.3em] text-amber-400">
            Conoce nuestra esencia
          </p>

          <h1 className="mb-6 text-4xl font-extrabold md:text-6xl">
            ¿Quiénes somos?
          </h1>

          <p className="mx-auto max-w-2xl text-lg leading-relaxed text-emerald-100 md:text-xl">
            Somos Azyra Colombia, una plataforma creada para conectar a
            las personas con la riqueza turística, natural y cultural de
            nuestro país.
          </p>

          <p className="mt-8 text-lg font-semibold italic text-amber-400">
            Un país. Mil maravillas. Infinitas historias.
          </p>
        </div>

        <div className="absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-emerald-800/40 blur-2xl" />
        <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-amber-400/10 blur-2xl" />
      </section>

      {/* NUESTRA HISTORIA */}
      <section className="px-6 py-20 md:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
          <div>
            <p className="mb-3 font-bold uppercase tracking-widest text-amber-500">
              Nuestra historia
            </p>

            <h2 className="mb-6 text-3xl font-extrabold text-emerald-950 md:text-4xl">
              Colombia tiene mucho por contar
            </h2>

            <p className="mb-5 leading-relaxed text-gray-600">
              Azyra Colombia nace con el propósito de reunir en un solo
              lugar información turística que permita descubrir los
              diferentes destinos, servicios y eventos que ofrece nuestro
              país.
            </p>

            <p className="leading-relaxed text-gray-600">
              Queremos facilitar la conexión entre viajeros y experiencias,
              resaltando la diversidad de Colombia y promoviendo el turismo
              responsable en cada uno de sus territorios.
            </p>
          </div>

          <div className="relative flex min-h-72 items-center justify-center overflow-hidden rounded-3xl bg-[#DCE9DF] p-10">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-amber-300/40" />
            <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-emerald-300/40" />

            <div className="relative text-center">
              <FaLeaf className="mx-auto mb-5 text-7xl text-emerald-800" />

              <h3 className="text-2xl font-extrabold text-emerald-950">
                Azyra Colombia
              </h3>

              <p className="mt-3 text-lg font-medium text-emerald-800">
                Descubre, explora y vive Colombia.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* COLOMBIA EN CIFRAS */}
      <section className="bg-[#DCE9DF] px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <p className="mb-3 font-bold uppercase tracking-widest text-amber-600">
              Nuestra riqueza
            </p>

            <h2 className="text-3xl font-extrabold text-emerald-950 md:text-4xl">
              Un país extraordinario
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-gray-600">
              Colombia es un territorio lleno de diversidad, naturaleza,
              cultura y lugares maravillosos por descubrir.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {numeros.map((item, index) => (
              <div
                key={index}
                className="rounded-2xl bg-white p-8 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-lg"
              >
                <div className="mb-4 flex justify-center text-4xl text-emerald-700">
                  {item.icono}
                </div>

                <p className="text-4xl font-extrabold text-emerald-950">
                  {item.valor}
                </p>

                <p className="mt-2 font-semibold text-gray-600">
                  {item.texto}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MISIÓN Y VISIÓN */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <p className="mb-3 font-bold uppercase tracking-widest text-amber-500">
              Nuestro propósito
            </p>

            <h2 className="text-3xl font-extrabold text-emerald-950 md:text-4xl">
              Lo que nos inspira
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <article className="rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm transition hover:shadow-lg">
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-3xl text-emerald-800">
                <FaBullseye />
              </div>

              <h3 className="mb-4 text-2xl font-bold text-emerald-950">
                Nuestra misión
              </h3>

              <p className="leading-relaxed text-gray-600">
                Facilitar el acceso a información sobre destinos, servicios
                y eventos turísticos de Colombia, promoviendo su riqueza
                natural y cultural e incentivando experiencias de viaje
                responsables y enriquecedoras.
              </p>
            </article>

            <article className="rounded-3xl border border-amber-100 bg-white p-8 shadow-sm transition hover:shadow-lg">
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-3xl text-amber-600">
                <FaEye />
              </div>

              <h3 className="mb-4 text-2xl font-bold text-emerald-950">
                Nuestra visión
              </h3>

              <p className="leading-relaxed text-gray-600">
                Ser una plataforma turística reconocida por conectar a
                viajeros con los destinos y experiencias de Colombia,
                contribuyendo al fortalecimiento y la promoción del turismo
                nacional.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* NUESTROS VALORES */}
      <section className="bg-[#DCE9DF] px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <p className="mb-3 font-bold uppercase tracking-widest text-amber-600">
              Nuestra esencia
            </p>

            <h2 className="text-3xl font-extrabold text-emerald-950 md:text-4xl">
              Los valores que nos representan
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {valores.map((valor, index) => (
              <article
                key={index}
                className="rounded-2xl bg-white p-8 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-lg"
              >
                <div className="mb-5 flex justify-center text-5xl text-emerald-700">
                  {valor.icono}
                </div>

                <h3 className="mb-4 text-xl font-bold text-emerald-950">
                  {valor.titulo}
                </h3>

                <p className="leading-relaxed text-gray-600">
                  {valor.descripcion}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* LLAMADO A LA ACCIÓN */}
      <section className="bg-emerald-950 px-6 py-20 text-center text-white">
        <div className="mx-auto max-w-3xl">
          <p className="mb-4 font-bold uppercase tracking-widest text-amber-400">
            Tu próxima aventura comienza aquí
          </p>

          <h2 className="mb-6 text-3xl font-extrabold md:text-4xl">
            Colombia tiene una historia para ti
          </h2>

          <p className="mb-9 leading-relaxed text-emerald-100">
            Explora nuevos lugares, conoce nuestras tradiciones y descubre
            todo lo que nuestro país tiene preparado para ti.
          </p>

          <Link
            to="/servicios"
            className="inline-flex items-center justify-center rounded-lg bg-amber-400 px-8 py-3 font-bold text-emerald-950 !no-underline transition hover:bg-amber-300"
          >
            Descubre nuestros servicios
          </Link>
        </div>
      </section>
    </main>
  );
}
