
import { useLocation } from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import AppRoutes from "./routes/AppRoutes";
import ScrollToTop from "./components/ScrollToTop";

function App() {
  const location = useLocation();

  const esPanel =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/empleado") ||
    location.pathname.startsWith("/cliente");

  return (
    <>
      <ScrollToTop />

      {!esPanel && <Header />}

      <main className={esPanel ? "min-h-screen" : "pt-20 min-h-screen"}>
        <AppRoutes />
      </main>

      {!esPanel && (
        <>
          <Footer />
          <WhatsAppButton />
        </>
      )}
    </>
  );
}

export default App;
