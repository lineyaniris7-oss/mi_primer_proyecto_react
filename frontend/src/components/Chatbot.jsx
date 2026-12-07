
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import {
  FaXmark,
  FaPaperPlane,
  FaUser,
  FaMinus,
} from "react-icons/fa6";

import { preguntarChatbotAPI } from "../services/chatbotService";

// ==========================================
// ROBOT TECNOLÓGICO DE AZYRA
// ==========================================

function RobotIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      aria-label="Robot de Azyra"
      role="img"
    >
      <defs>
        <linearGradient id="robotMetal" x1="20" y1="10" x2="80" y2="90">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#DDEEE8" />
          <stop offset="100%" stopColor="#A7C9BB" />
        </linearGradient>

        <linearGradient id="robotDark" x1="20" y1="20" x2="80" y2="80">
          <stop offset="0%" stopColor="#065F46" />
          <stop offset="100%" stopColor="#022C22" />
        </linearGradient>

        <linearGradient id="robotGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      <path
        d="M50 9V20"
        stroke="#FBBF24"
        strokeWidth="5"
        strokeLinecap="round"
      />

      <circle
        cx="50"
        cy="8"
        r="6"
        fill="url(#robotGold)"
        stroke="#92400E"
        strokeWidth="1.5"
      />

      <rect
        x="15"
        y="28"
        width="70"
        height="58"
        rx="23"
        fill="url(#robotMetal)"
        stroke="#A7C9BB"
        strokeWidth="2"
      />

      <rect
        x="8"
        y="43"
        width="12"
        height="23"
        rx="5"
        fill="url(#robotGold)"
        stroke="#B45309"
        strokeWidth="1.5"
      />

      <rect
        x="80"
        y="43"
        width="12"
        height="23"
        rx="5"
        fill="url(#robotGold)"
        stroke="#B45309"
        strokeWidth="1.5"
      />

      <rect
        x="23"
        y="39"
        width="54"
        height="32"
        rx="13"
        fill="url(#robotDark)"
        stroke="#047857"
        strokeWidth="2"
      />

      <ellipse cx="38" cy="53" rx="5" ry="7" fill="#6EE7B7" />
      <ellipse cx="62" cy="53" rx="5" ry="7" fill="#6EE7B7" />

      <circle cx="36" cy="50" r="2" fill="white" />
      <circle cx="60" cy="50" r="2" fill="white" />

      <path
        d="M43 63H57"
        stroke="#FCD34D"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <path
        d="M31 31H45"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      <circle cx="73" cy="32" r="2" fill="#FBBF24" />

      <path
        d="M39 86V91H61V86"
        stroke="#A7C9BB"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <circle cx="50" cy="80" r="2" fill="#D97706" />
    </svg>
  );
}

// ==========================================
// SALUDO INICIAL SEGÚN EL USUARIO
// ==========================================

const TIEMPO_INACTIVIDAD = 30 * 60 * 1000;

function obtenerSaludoInicial(usuario) {
  const rol = String(
    usuario?.rol?.nombre ||
      usuario?.rol ||
      usuario?.role ||
      ""
  )
    .trim()
    .toLowerCase();

  const nombre = usuario?.nombre?.trim();

  if (rol === "administrador") {
    return "¡Hola, administrador! Soy el asistente virtual de Azyra. ¿En qué puedo ayudarte hoy?";
  }

  if (rol === "empleado") {
    return `¡Hola${nombre ? `, ${nombre}` : ", empleado"}! Soy el asistente virtual de Azyra. ¿En qué puedo ayudarte hoy?`;
  }

  return `¡Hola${nombre ? `, ${nombre}` : ""}! Soy el asistente virtual de Azyra. ¿En qué puedo ayudarte hoy?`;
}

function crearMensajeInicial(usuario) {
  return {
    id: `saludo-${usuario?.id || "usuario"}-${Date.now()}`,
    tipo: "asistente",
    texto: obtenerSaludoInicial(usuario),
  };
}

// ==========================================
// CHATBOT
// ==========================================

function Chatbot({ usuario }) {
  const location = useLocation();

  const [abierto, setAbierto] = useState(false);
  const [pregunta, setPregunta] = useState("");
  const [cargando, setCargando] = useState(false);

  const [mensajes, setMensajes] = useState(() => [
    crearMensajeInicial(usuario),
  ]);

  const mensajesRef = useRef(null);
  const inputRef = useRef(null);
  const ultimaActividadRef = useRef(Date.now());

  // ==========================================
  // IDENTIFICAR RUTAS DONDE NO SE MUESTRA
  // ==========================================

  const esFlujoCompra =
    location.pathname.startsWith("/checkout") ||
    location.pathname.startsWith("/azyra-pay");

  // ==========================================
  // DESPLAZAR AL ÚLTIMO MENSAJE
  // ==========================================

  useEffect(() => {
    if (mensajesRef.current) {
      mensajesRef.current.scrollTop =
        mensajesRef.current.scrollHeight;
    }
  }, [mensajes, cargando]);

  // ==========================================
  // REINICIAR SI CAMBIA LA CUENTA
  // ==========================================

  useEffect(() => {
    setMensajes([crearMensajeInicial(usuario)]);
    setPregunta("");
    ultimaActividadRef.current = Date.now();
  }, [usuario?.id, usuario?.nombre, usuario?.rol]);

  // ==========================================
  // ABRIR O MINIMIZAR EL CHAT
  // ==========================================

  const alternarChat = () => {
    if (!abierto) {
      const tiempoInactivo =
        Date.now() - ultimaActividadRef.current;

      if (tiempoInactivo >= TIEMPO_INACTIVIDAD) {
        setMensajes([crearMensajeInicial(usuario)]);
        setPregunta("");
        ultimaActividadRef.current = Date.now();
      }
    }

    setAbierto((estado) => !estado);
  };

  // ==========================================
  // ENVIAR MENSAJE
  // ==========================================

  const enviarMensaje = async (evento) => {
    evento?.preventDefault();

    const texto = pregunta.trim();

    if (!texto || cargando) return;

    const ahora = Date.now();

    const tiempoInactivo =
      ahora - ultimaActividadRef.current;

    const conversacionNueva =
      tiempoInactivo >= TIEMPO_INACTIVIDAD;

    const mensajeUsuario = {
      id: ahora,
      tipo: "usuario",
      texto,
    };

    if (conversacionNueva) {
      setMensajes([
        crearMensajeInicial(usuario),
        mensajeUsuario,
      ]);
    } else {
      setMensajes((anteriores) => [
        ...anteriores,
        mensajeUsuario,
      ]);
    }

    ultimaActividadRef.current = ahora;

    setPregunta("");
    setCargando(true);

    try {
      const respuesta = await preguntarChatbotAPI(texto);

      setMensajes((anteriores) => [
        ...anteriores,
        {
          id: Date.now() + 1,
          tipo: "asistente",
          texto: respuesta,
        },
      ]);
    } catch (error) {
      setMensajes((anteriores) => [
        ...anteriores,
        {
          id: Date.now() + 1,
          tipo: "error",
          texto:
            error.message ||
            "No fue posible comunicarse con el asistente.",
        },
      ]);
    } finally {
      ultimaActividadRef.current = Date.now();
      setCargando(false);
      inputRef.current?.focus();
    }
  };

  // ==========================================
  // VALIDAR SESIÓN Y RUTA
  // ==========================================

  if (!usuario || esFlujoCompra) return null;

  // ==========================================
  // INTERFAZ
  // ==========================================

  return (
    <div
      className="flex flex-col items-end"
      style={{
        position: "fixed",
        right: "20px",
        bottom: "20px",
        zIndex: 999999,
        pointerEvents: "auto",
      }}
    >
      {/* VENTANA DEL CHAT */}
      {abierto && (
        <div className="mb-4 flex h-[min(600px,75vh)] w-[min(370px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-2xl">

          {/* ENCABEZADO */}
          <div className="flex items-center justify-between bg-gradient-to-r from-emerald-800 to-emerald-600 px-4 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-amber-300/50 bg-emerald-950/40">
                <RobotIcon className="h-11 w-11" />
              </div>

              <div>
                <h3 className="font-bold leading-tight">
                  Azyra Asistente
                </h3>

                <p className="mt-1 text-xs text-emerald-100">
                  Asistente virtual turístico
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setAbierto(false)}
                title="Minimizar chat"
                className="rounded-full p-2 transition hover:bg-white/15"
              >
                <FaMinus />
              </button>

              <button
                type="button"
                onClick={() => setAbierto(false)}
                title="Cerrar chat"
                className="rounded-full p-2 transition hover:bg-white/15"
              >
                <FaXmark />
              </button>
            </div>
          </div>

          {/* MENSAJES */}
          <div
            ref={mensajesRef}
            className="flex-1 space-y-4 overflow-y-auto bg-slate-50 p-4"
          >
            {mensajes.map((mensaje) => (
              <div
                key={mensaje.id}
                className={`flex items-end gap-2 ${
                  mensaje.tipo === "usuario"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                {mensaje.tipo !== "usuario" && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-amber-200 bg-emerald-900">
                    <RobotIcon className="h-8 w-8" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    mensaje.tipo === "usuario"
                      ? "rounded-br-sm bg-emerald-700 text-white"
                      : mensaje.tipo === "error"
                        ? "rounded-bl-sm border border-red-200 bg-red-50 text-red-700"
                        : "rounded-bl-sm border border-slate-200 bg-white text-slate-700 shadow-sm"
                  }`}
                >
                  {mensaje.texto}
                </div>

                {mensaje.tipo === "usuario" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                    <FaUser />
                  </div>
                )}
              </div>
            ))}

            {/* INDICADOR DE ESCRITURA */}
            {cargando && (
              <div className="flex items-end gap-2">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-amber-200 bg-emerald-900">
                  <RobotIcon className="h-8 w-8" />
                </div>

                <div className="rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 shadow-sm">
                  <div className="flex gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-600" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-600 [animation-delay:150ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-600 [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* CAMPO PARA ESCRIBIR */}
          <form
            onSubmit={enviarMensaje}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={pregunta}
              onChange={(evento) => setPregunta(evento.target.value)}
              placeholder="Escribe tu pregunta..."
              disabled={cargando}
              maxLength={1000}
              className="min-w-0 flex-1 rounded-full border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-100"
            />

            <button
              type="submit"
              disabled={!pregunta.trim() || cargando}
              title="Enviar mensaje"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FaPaperPlane />
            </button>
          </form>
        </div>
      )}

      {/* BOTÓN FLOTANTE CIRCULAR */}
      <button
        type="button"
        onClick={alternarChat}
        title={abierto ? "Cerrar asistente" : "Abrir asistente de Azyra"}
        aria-label={abierto ? "Cerrar asistente" : "Abrir asistente"}
        style={{
          width: "72px",
          height: "72px",
          minWidth: "72px",
          minHeight: "72px",
          aspectRatio: "1 / 1",
          borderRadius: "50%",
        }}
        className="group relative flex shrink-0 items-center justify-center overflow-hidden border-[3px] border-white bg-gradient-to-br from-emerald-500 via-emerald-700 to-emerald-950 shadow-xl transition-all duration-300 hover:scale-110 hover:shadow-emerald-900/40 active:scale-95"
      >
        <span className="pointer-events-none absolute inset-[4px] rounded-full border border-white/20" />

        {abierto ? (
          <FaXmark className="relative z-10 text-2xl text-white transition-transform duration-300 group-hover:rotate-90" />
        ) : (
          <RobotIcon className="relative z-10 h-[62px] w-[62px] transition-transform duration-300 group-hover:scale-110" />
        )}
      </button>
    </div>
  );
}

export default Chatbot;
