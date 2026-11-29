
import { useEffect, useState } from "react";
import { FaUser, FaEnvelope, FaIdCard, FaShieldHalved } from "react-icons/fa6";
import { obtenerUsuarioActualAPI } from "../../services/authService";

function MisDatos({ usuario }) {
  const [datos, setDatos] = useState(usuario || null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setCargando(true);
        setError("");

        const respuesta = await obtenerUsuarioActualAPI();
        setDatos(respuesta);
      } catch (err) {
        setError(
          err.message || "No fue posible cargar tus datos personales."
        );
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, []);

  if (cargando) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <p className="text-emerald-700">Cargando tus datos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
        {error}
      </div>
    );
  }

  const campos = [
    {
      titulo: "Nombre completo",
      valor: datos?.nombre || "No disponible",
      icono: FaUser,
    },
    {
      titulo: "Correo electrónico",
      valor: datos?.correo || "No disponible",
      icono: FaEnvelope,
    },
    {
      titulo: "Identificador de usuario",
      valor: datos?.id ?? "No disponible",
      icono: FaIdCard,
    },
    {
      titulo: "Rol de la cuenta",
      valor: datos?.rol || "Cliente",
      icono: FaShieldHalved,
    },
  ];

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-2xl font-bold text-gray-800">
          Mis datos personales
        </h2>

        <p className="mt-2 text-gray-500">
          Aquí puedes consultar la información asociada a tu cuenta.
        </p>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-7 flex items-center gap-4 border-b border-gray-100 pb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold uppercase text-emerald-800">
            {datos?.nombre?.charAt(0) || "C"}
          </div>

          <div>
            <h3 className="text-xl font-bold text-gray-800">
              {datos?.nombre || "Cliente"}
            </h3>

            <p className="text-sm text-emerald-700">
              Cuenta de cliente
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {campos.map((campo) => {
            const Icono = campo.icono;

            return (
              <div
                key={campo.titulo}
                className="rounded-xl border border-gray-100 bg-gray-50 p-5"
              >
                <div className="mb-3 flex items-center gap-3 text-emerald-700">
                  <Icono />
                  <span className="text-sm font-semibold">
                    {campo.titulo}
                  </span>
                </div>

                <p className="break-words font-medium text-gray-800">
                  {campo.valor}
                </p>
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-sm text-gray-400">
          Esta información se muestra en modo de consulta.
        </p>
      </section>
    </div>
  );
}

export default MisDatos;
