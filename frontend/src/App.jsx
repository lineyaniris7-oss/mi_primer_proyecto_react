
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import Chatbot from "./components/Chatbot";

import AppRoutes from "./routes/AppRoutes";
import ScrollToTop from "./components/ScrollToTop";

import { obtenerUsuarioActualAPI } from "./services/authService";

function App() {
  const location = useLocation();

  const [usuarioAutenticado, setUsuarioAutenticado] = useState(null);
  const [validandoSesion, setValidandoSesion] = useState(true);

  const solicitudActual = useRef(0);

  // IDENTIFICAR TIPO DE PÁGINA
  const esPanel =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/empleado") ||
    location.pathname.startsWith("/cliente");

  const esFlujoCompra =
    location.pathname.startsWith("/checkout") ||
    location.pathname.startsWith("/azyra-pay");

  const mostrarMarcoSitio = !esPanel && !esFlujoCompra;

  // VALIDAR LA SESIÓN DEL USUARIO
  useEffect(() => {
    let componenteActivo = true;

    const validarSesion = async () => {
      const numeroSolicitud = ++solicitudActual.current;

      setValidandoSesion(true);

      try {
        const usuario = await obtenerUsuarioActualAPI();

        if (
          componenteActivo &&
          numeroSolicitud === solicitudActual.current
        ) {
          setUsuarioAutenticado(usuario);
        }
      } catch (error) {
        if (
          componenteActivo &&
          numeroSolicitud === solicitudActual.current
        ) {
          setUsuarioAutenticado(null);
        }
      } finally {
        if (
          componenteActivo &&
          numeroSolicitud === solicitudActual.current
        ) {
          setValidandoSesion(false);
        }
      }
    };

    validarSesion();

    window.addEventListener("auth-change", validarSesion);

    const detectarCambioStorage = (evento) => {
      if (evento.key === "sesion" || evento.key === null) {
        validarSesion();
      }
    };

    window.addEventListener("storage", detectarCambioStorage);

    return () => {
      componenteActivo = false;

      solicitudActual.current++;

      window.removeEventListener("auth-change", validarSesion);
      window.removeEventListener("storage", detectarCambioStorage);
    };
  }, []);

  return (
    <>
      <ScrollToTop />

      {/* ENCABEZADO PÚBLICO */}
      {mostrarMarcoSitio && <Header />}

      {/* CONTENIDO PRINCIPAL */}
      <main
        className={mostrarMarcoSitio ? "pt-20 min-h-screen" : "min-h-screen"}
        data-authenticated={usuarioAutenticado ? "true" : "false"}
        data-auth-checking={validandoSesion ? "true" : "false"}
      >
        <AppRoutes />
      </main>

      {/* FOOTER PÚBLICO */}
      {mostrarMarcoSitio && <Footer />}

      {/* WHATSAPP: SOLO EN EL SITIO PÚBLICO */}
      {mostrarMarcoSitio && <WhatsAppButton />}

      {/* CHATBOT: SITIO PÚBLICO Y PANELES */}
      {!esFlujoCompra && !validandoSesion && (
        <Chatbot usuario={usuarioAutenticado} />
      )}
    </>
  );
}

export default App;
