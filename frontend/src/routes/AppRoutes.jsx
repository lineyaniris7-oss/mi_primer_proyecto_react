
import { Routes, Route, Navigate } from "react-router-dom";

import Index from "../pages/Index";
import Nosotros from "../pages/Nosotros";
import Contacto from "../pages/Contacto";
import Login from "../pages/Login";
import RecuperarContrasena from "../pages/RecuperarContrasena";
import Cliente from "../pages/Cliente";
import Servicios from "../pages/Servicios";
import Eventos from "../pages/Eventos";
import DetalleServicio from "../pages/DetalleServicio";
import DetalleEvento from "../pages/DetalleEvento";
import Checkout from "../pages/Checkout";
import AzyraPay from "../pages/AzyraPay";

import ProtectedRoute from "./ProtectedRoute";

import Admin from "../pages/Admin";
import Empleado from "../pages/Empleado";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Páginas públicas */}
      <Route path="/" element={<Index />} />
      <Route path="/nosotros" element={<Nosotros />} />
      <Route path="/contacto" element={<Contacto />} />
      <Route path="/login" element={<Login />} />
      <Route path="/servicios" element={<Servicios />} />
      <Route path="/servicios/:id" element={<DetalleServicio />} />
      <Route path="/eventos" element={<Eventos />} />
      <Route path="/eventos/:id" element={<DetalleEvento />} />

      {/* Recuperación de contraseña */}
      <Route
        path="/recuperar-contrasena"
        element={<RecuperarContrasena />}
      />

      {/* Panel del administrador */}
      <Route element={<ProtectedRoute roles={["Administrador"]} />}>
        <Route path="/admin" element={<Admin />} />
      </Route>

      {/* Panel del empleado */}
      <Route element={<ProtectedRoute roles={["Empleado"]} />}>
        <Route path="/empleado" element={<Empleado />} />
      </Route>

      {/* Panel del cliente */}
      <Route element={<ProtectedRoute roles={["Cliente"]} />}>
        <Route path="/cliente" element={<Cliente />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/azyra-pay/:pedidoId" element={<AzyraPay />} />
        <Route
          path="/carrito"
          element={
            <Navigate
              to="/cliente"
              state={{ seccion: "Carrito" }}
              replace
            />
          }
        />
        <Route
          path="/mis-pedidos"
          element={
            <Navigate
              to="/cliente"
              state={{ seccion: "Mis pedidos" }}
              replace
            />
          }
        />
      </Route>

      {/* Página no encontrada */}
      <Route
        path="*"
        element={
          <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
            <h1 className="text-5xl font-bold text-emerald-800">
              404
            </h1>
            <p className="mt-3 text-gray-600">
              La página que buscas no existe.
            </p>
          </div>
        }
      />
    </Routes>
  );
};

export default AppRoutes;
