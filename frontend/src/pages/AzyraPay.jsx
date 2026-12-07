
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import {
  FaBuildingColumns,
  FaCreditCard,
  FaMobileScreenButton,
  FaCheck,
  FaCircleExclamation,
  FaArrowRight,
  FaShieldHalved,
} from "react-icons/fa6";

import CheckoutHeader from "../components/checkout/CheckoutHeader";
import {
  procesarPagoAPI,
  consultarEstadoPagoAPI,
} from "../services/compraService";

const METODOS = [
  { id: "tarjeta", nombre: "Tarjetas", detalle: "Débito y crédito", icono: FaCreditCard },
  { id: "nequi", nombre: "Nequi", detalle: "Billetera digital", icono: FaMobileScreenButton },
  { id: "pse", nombre: "PSE", detalle: "Débito desde tu banco", icono: FaBuildingColumns },
  { id: "daviplata", nombre: "Daviplata", detalle: "Billetera digital", icono: FaMobileScreenButton },
];

const BANCOS = [
  ["bancolombia", "Bancolombia"],
  ["davivienda", "Davivienda"],
  ["banco_de_bogota", "Banco de Bogotá"],
  ["bbva", "BBVA"],
  ["banco_de_occidente", "Banco de Occidente"],
  ["banco_popular", "Banco Popular"],
  ["av_villas", "AV Villas"],
  ["banco_caja_social", "Banco Caja Social"],
  ["scotiabank_colpatria", "Scotiabank Colpatria"],
  ["itau", "Itaú"],
  ["banco_agrario", "Banco Agrario"],
  ["banco_falabella", "Banco Falabella"],
  ["banco_pichincha", "Banco Pichincha"],
  ["gnb_sudameris", "GNB Sudameris"],
  ["bancoomeva", "Bancoomeva"],
  ["otro", "Otro banco"],
];

const identificarFranquicia = (numero) => {
  if (/^4/.test(numero)) return "Visa";
  if (/^(34|37)/.test(numero)) return "American Express";

  const prefijo2 = Number(numero.slice(0, 2));
  const prefijo4 = Number(numero.slice(0, 4));

  if (
    (prefijo2 >= 51 && prefijo2 <= 55) ||
    (prefijo4 >= 2221 && prefijo4 <= 2720)
  ) {
    return "Mastercard";
  }

  if (/^(50|5[6-9]|6[0-9])/.test(numero)) return "Maestro";

  return "";
};

const validarLuhn = (numero) => {
  let suma = 0;
  let duplicar = false;

  for (let indice = numero.length - 1; indice >= 0; indice -= 1) {
    let digito = Number(numero[indice]);

    if (duplicar) {
      digito *= 2;
      if (digito > 9) digito -= 9;
    }

    suma += digito;
    duplicar = !duplicar;
  }

  return suma > 0 && suma % 10 === 0;
};

const formatearPrecio = (valor) =>
  Number(valor || 0).toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });

const claseInput =
  "mt-2 w-full rounded-xl border border-emerald-100 bg-[#FAFCFA] px-4 py-3 text-gray-800 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

const esAprobado = (resultado) =>
  resultado?.estado_pago === "aprobado" &&
  resultado?.estado_pedido === "pagado";

const esRechazado = (resultado) =>
  ["rechazado", "error"].includes(resultado?.estado_pago) &&
  resultado?.estado_pedido === "pago_fallido";

const esCancelado = (resultado) =>
  resultado?.estado_pedido === "cancelado";

const esResultadoDefinitivo = (resultado) =>
  esAprobado(resultado) ||
  esRechazado(resultado) ||
  esCancelado(resultado);

function AzyraPay() {
  const { pedidoId } = useParams();
  const location = useLocation();

  const [metodo, setMetodo] = useState("tarjeta");
  const [banco, setBanco] = useState("");
  const [numeroTarjeta, setNumeroTarjeta] = useState("");
  const [titular, setTitular] = useState("");
  const [vencimiento, setVencimiento] = useState("");
  const [cvv, setCvv] = useState("");
  const [celular, setCelular] = useState("");

  const [procesando, setProcesando] = useState(false);
  const [respuestaPago, setRespuestaPago] = useState(null);
  const [error, setError] = useState("");
  const [avisoConsulta, setAvisoConsulta] = useState("");
  const [marca, setMarca] = useState("");

  const consultaEnCurso = useRef(false);

  const checkoutIniciado =
    location.state?.checkoutIniciado === true ||
    sessionStorage.getItem("azyraCheckoutIniciado") === String(pedidoId);

  const aprobado = esAprobado(respuestaPago);
  const rechazado = esRechazado(respuestaPago);
  const cancelado = esCancelado(respuestaPago);

  const esperandoConfirmacion =
    Boolean(respuestaPago) && !esResultadoDefinitivo(respuestaPago);

  // =====================================================
  // CONSULTAR AUTOMÁTICAMENTE EL ESTADO DEL PAGO
  // =====================================================

  useEffect(() => {
    if (
      !respuestaPago ||
      esResultadoDefinitivo(respuestaPago) ||
      !pedidoId
    ) {
      return undefined;
    }

    let activo = true;

    const consultarEstado = async () => {
      if (consultaEnCurso.current) return;

      consultaEnCurso.current = true;

      try {
        const pedido = await consultarEstadoPagoAPI(pedidoId);

        if (!activo) return;

        const pagos = Array.isArray(pedido?.pagos)
          ? [...pedido.pagos]
          : [];

        const pago = pagos.sort(
          (a, b) => Number(b.id || 0) - Number(a.id || 0)
        )[0];

        if (!pago) {
          setAvisoConsulta(
            "Estamos esperando la información de confirmación del pago."
          );
          return;
        }

        const resultadoActualizado = {
          pedido_id: pedido.id,
          estado_pedido: pedido.estado,
          estado_pago: pago.estado,
          total: pedido.total,
          metodo_pago: pago.metodo,
          mensaje:
            pedido.estado === "pagado" && pago.estado === "aprobado"
              ? "Tu pago fue aprobado y tus reservas están confirmadas."
              : pedido.estado === "pago_fallido"
                ? "El pago no pudo ser aprobado. No se generaron reservas."
                : pedido.estado === "cancelado"
                  ? "Este pedido fue cancelado."
                  : "Tu pago continúa en procesamiento.",
        };

        setRespuestaPago(resultadoActualizado);
        setAvisoConsulta("");
      } catch (err) {
        if (activo) {
          setAvisoConsulta(
            "No hemos podido actualizar el estado en este momento. Seguiremos intentando consultar la confirmación."
          );
        }
      } finally {
        consultaEnCurso.current = false;
      }
    };

    consultarEstado();

    const intervalo = window.setInterval(consultarEstado, 2000);

    return () => {
      activo = false;
      window.clearInterval(intervalo);
    };
  }, [
    pedidoId,
    respuestaPago?.estado_pago,
    respuestaPago?.estado_pedido,
  ]);

  if (!checkoutIniciado || !/^\d+$/.test(pedidoId || "")) {
    return (
      <Navigate
        to="/cliente"
        state={{ seccion: "Carrito" }}
        replace
      />
    );
  }

  // =====================================================
  // FORMULARIO
  // =====================================================

  const cambiarTarjeta = (valor) => {
    const soloDigitos = valor.replace(/\D/g, "").slice(0, 19);

    setNumeroTarjeta(
      soloDigitos.replace(/(.{4})/g, "$1 ").trim()
    );

    setMarca(identificarFranquicia(soloDigitos));
  };

  const validarFormulario = () => {
    if (metodo === "tarjeta") {
      const numero = numeroTarjeta.replace(/\s/g, "");

      const longitudes = {
        Visa: [13, 16, 19],
        Mastercard: [16],
        "American Express": [15],
        Maestro: Array.from(
          { length: 8 },
          (_, indice) => indice + 12
        ),
      };

      if (!marca || !longitudes[marca]?.includes(numero.length)) {
        return "Revisa la franquicia y la longitud del número ingresado.";
      }

      if (!validarLuhn(numero)) {
        return "El número ingresado no supera la validación de formato.";
      }

      if (titular.trim().length < 2) {
        return "Ingresa el nombre del titular.";
      }

      if (!/^\d{4}-\d{2}$/.test(vencimiento)) {
        return "Selecciona una fecha de vencimiento válida.";
      }

      const [anio, mes] = vencimiento.split("-").map(Number);
      const ahora = new Date();

      if (
        anio < ahora.getFullYear() ||
        (anio === ahora.getFullYear() && mes < ahora.getMonth() + 1)
      ) {
        return "La fecha de vencimiento debe ser futura.";
      }

      const longitudCvv = marca === "American Express" ? 4 : 3;

      if (!new RegExp(`^\\d{${longitudCvv}}$`).test(cvv)) {
        return `Ingresa un código de seguridad de ${longitudCvv} dígitos.`;
      }
    }

    if (metodo === "nequi" || metodo === "daviplata") {
      if (!/^3\d{9}$/.test(celular)) {
        return "Ingresa un número celular válido de 10 dígitos que inicie por 3.";
      }
    }

    if (metodo === "pse" && !banco) {
      return "Selecciona una entidad bancaria para PSE.";
    }

    return "";
  };

  const limpiarDatosPago = () => {
    setNumeroTarjeta("");
    setTitular("");
    setVencimiento("");
    setCvv("");
    setCelular("");
    setMarca("");
  };

  const enviarPago = async (evento) => {
    evento.preventDefault();
    setError("");

    const errorValidacion = validarFormulario();

    if (errorValidacion) {
      setError(errorValidacion);
      return;
    }

    const solicitud = {
      metodo_pago: metodo,
    };

    if (metodo === "pse") {
      solicitud.banco = banco;
    }

    try {
      setProcesando(true);

      const resultado = await procesarPagoAPI(
        pedidoId,
        solicitud
      );

      setRespuestaPago(resultado);
      setAvisoConsulta("");
      limpiarDatosPago();
    } catch (err) {
      setError(
        err.message || "No fue posible iniciar el procesamiento."
      );

      limpiarDatosPago();
    } finally {
      setProcesando(false);
    }
  };

  // =====================================================
  // PANTALLA DE PROCESAMIENTO
  // =====================================================

  if (esperandoConfirmacion) {
    return (
      <main className="min-h-screen bg-[#F5F8F5]">
        <CheckoutHeader
          activeStep={3}
          paymentCompleted={aprobado}
        />

        <section className="mx-auto flex min-h-[75vh] max-w-3xl items-center justify-center px-4 py-12">
          <div className="w-full rounded-[2rem] border border-emerald-100 bg-white px-6 py-12 text-center shadow-xl shadow-emerald-950/5 sm:px-12">
            <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-100 opacity-60" />
              <span className="absolute inset-2 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-800" />
              <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-950 text-3xl text-white">
                <FaShieldHalved />
              </span>
            </div>

            <p className="mt-9 text-xs font-bold uppercase tracking-[0.22em] text-amber-600">
              Azyra Pay
            </p>

            <h1 className="mt-3 text-3xl font-extrabold text-emerald-950 sm:text-4xl">
              Estamos confirmando tu compra
            </h1>

            <p className="mx-auto mt-4 max-w-lg leading-7 text-gray-600">
              Tu pago está siendo procesado. Estamos esperando la
              confirmación segura del servidor para finalizar tu compra.
            </p>

            <div className="mx-auto mt-8 flex max-w-sm items-center justify-center gap-3 rounded-2xl bg-emerald-50 p-4 text-left">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-emerald-800 shadow-sm">
                <FaShieldHalved />
              </span>
              <div>
                <p className="font-bold text-emerald-950">
                  Verificando tu pago
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  No cierres esta ventana mientras confirmamos tu compra.
                </p>
              </div>
            </div>

            <div className="mt-8">
              <div className="h-1.5 overflow-hidden rounded-full bg-emerald-100">
                <div className="h-full w-1/3 animate-pulse rounded-full bg-emerald-700" />
              </div>

              <p className="mt-4 text-sm font-semibold text-emerald-800">
                Pedido #{pedidoId}
              </p>
            </div>

            {avisoConsulta && (
              <p
                role="status"
                className="mt-6 rounded-xl bg-amber-50 p-3 text-sm text-amber-800"
              >
                {avisoConsulta}
              </p>
            )}

            <p className="mt-6 text-xs leading-5 text-gray-400">
              Esta pantalla se actualizará automáticamente cuando el
              servidor confirme el resultado. No necesitas realizar
              ninguna otra acción.
            </p>
          </div>
        </section>
      </main>
    );
  }

  // =====================================================
  // RESULTADO DEFINITIVO
  // =====================================================

  if (respuestaPago && esResultadoDefinitivo(respuestaPago)) {
    const titulo = aprobado
      ? "¡Compra confirmada!"
      : rechazado
        ? "Pago no aprobado"
        : "Pedido cancelado";

    const descripcion = aprobado
      ? "Tu pago fue aprobado y tus reservas están confirmadas."
      : rechazado
        ? "El pago no fue aprobado. No se generaron reservas."
        : "Este pedido fue cancelado y no se confirmaron reservas.";

    return (
      <main className="min-h-screen bg-[#F5F8F5]">
        <CheckoutHeader
          activeStep={3}
          paymentCompleted={aprobado}
        />

        <section className="flex min-h-[calc(100vh-80px)] items-center justify-center px-3 py-5 sm:px-5">
          <div className="grid w-full max-w-2xl overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-lg shadow-emerald-950/5 md:grid-cols-[0.85fr_1.15fr]">

            <div
              className={`order-1 flex flex-col items-center justify-center px-5 py-5 text-center md:row-span-2 ${
                aprobado
                  ? "bg-gradient-to-br from-emerald-950 to-emerald-800 text-white"
                  : "bg-gradient-to-br from-red-950 to-red-800 text-white"
              }`}
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full text-lg ${
                  aprobado
                    ? "bg-white text-emerald-800"
                    : "bg-white text-red-700"
                }`}
              >
                {aprobado ? <FaCheck /> : <FaCircleExclamation />}
              </div>

              <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.18em] opacity-75">
                {aprobado ? "Pago aprobado" : "Resultado del pago"}
              </p>

              <h1 className="mt-1 text-lg font-extrabold leading-tight">
                {titulo}
              </h1>

              <p className="mt-2 max-w-[230px] text-[11px] leading-5 text-white/85">
                {descripcion}
              </p>
            </div>

            <div className="order-2 flex flex-col justify-center p-4 sm:p-5">
              <div className="rounded-xl border border-emerald-100 bg-[#F8FBF8] p-3 sm:p-4">
                <h2 className="text-xs font-bold text-emerald-950">
                  Resumen de tu compra
                </h2>

                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3">
                  <div>
                    <dt className="text-[9px] font-bold uppercase tracking-wide text-gray-500">
                      Número de pedido
                    </dt>
                    <dd className="mt-1 text-sm font-extrabold text-emerald-950">
                      #{respuestaPago.pedido_id || pedidoId}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[9px] font-bold uppercase tracking-wide text-gray-500">
                      {aprobado ? "Total pagado" : "Total del pedido"}
                    </dt>
                    <dd className="mt-1 text-sm font-extrabold text-emerald-950">
                      {formatearPrecio(respuestaPago.total)}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[9px] font-bold uppercase tracking-wide text-gray-500">
                      Estado del pago
                    </dt>
                    <dd
                      className={`mt-1 text-xs font-bold ${
                        aprobado ? "text-emerald-700" : "text-red-700"
                      }`}
                    >
                      {respuestaPago.estado_pago}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[9px] font-bold uppercase tracking-wide text-gray-500">
                      Método de pago
                    </dt>
                    <dd className="mt-1 text-xs font-semibold text-gray-800">
                      {respuestaPago.metodo_pago || "No disponible"}
                    </dd>
                  </div>
                </dl>
              </div>

              {aprobado && (
                <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2">
                  <div className="flex flex-row flex-nowrap items-center gap-2">
                    <FaCheck
                      className="block h-4 w-4 flex-none text-emerald-700"
                    />
                    <span className="block whitespace-nowrap text-[11px] font-semibold leading-4 text-emerald-900">
                      Tus experiencias ya están reservadas.
                    </span>
                  </div>
                </div>
              )}

              {!aprobado && (
                <p className="mt-3 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-[11px] leading-4 text-red-800">
                  No se confirmaron reservas para este pedido.
                </p>
              )}
            </div>

            <div className="order-3 flex flex-col gap-2 border-t border-gray-100 bg-white px-4 py-3 sm:flex-row sm:justify-end sm:px-5">
              {aprobado ? (
                <>
                  <Link
                    to="/cliente"
                    state={{ seccion: "Mis reservas" }}
                    className="flex items-center justify-center gap-2 rounded-lg bg-emerald-950 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-800"
                  >
                    Mis reservas
                    <FaArrowRight className="text-[10px]" />
                  </Link>

                  <Link
                    to="/servicios"
                    className="flex items-center justify-center rounded-lg border border-emerald-200 px-4 py-2 text-xs font-bold text-emerald-950 transition hover:bg-emerald-50"
                  >
                    Explorar experiencias
                  </Link>
                </>
              ) : (
                <Link
                  to="/servicios"
                  className="flex items-center justify-center gap-2 rounded-lg bg-emerald-950 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-800"
                >
                  Volver a explorar
                  <FaArrowRight className="text-[10px]" />
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>
    );
  }

  // =====================================================
  // FORMULARIO DE PAGO
  // =====================================================

  return (
    <main className="min-h-screen bg-[#F5F8F5]">
      <CheckoutHeader
        activeStep={3}
        paymentCompleted={aprobado}
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-600">
            Finaliza tu compra
          </p>

          <h1 className="mt-2 text-4xl font-extrabold text-emerald-950">
            Azyra Pay
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-gray-600">
            Elige tu método de pago y completa la información solicitada.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[300px_1fr]">
          <nav
            aria-label="Métodos de pago"
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1"
          >
            {METODOS.map(({ id, nombre, detalle, icono: Icono }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setMetodo(id);
                  setError("");
                  limpiarDatosPago();
                }}
                aria-pressed={metodo === id}
                className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition ${
                  metodo === id
                    ? "border-emerald-900 bg-emerald-950 text-white shadow-md"
                    : "border-emerald-100 bg-white text-emerald-950 hover:border-emerald-300"
                }`}
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                    metodo === id ? "bg-white/10" : "bg-[#DCE9DF]"
                  }`}
                >
                  <Icono className="text-lg" />
                </span>

                <span>
                  <span className="block font-bold">{nombre}</span>
                  <span
                    className={`mt-0.5 block text-xs ${
                      metodo === id ? "text-emerald-100" : "text-gray-500"
                    }`}
                  >
                    {detalle}
                  </span>
                </span>
              </button>
            ))}
          </nav>

          <section className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-8">
            <form onSubmit={enviarPago} className="mt-2 space-y-5">
              {metodo === "tarjeta" && (
                <>
                  <div
                    className="flex flex-wrap gap-2 text-xs font-bold text-emerald-900"
                    aria-label="Franquicias aceptadas"
                  >
                    {["Visa", "Mastercard", "American Express", "Maestro"].map(
                      (franquicia) => (
                        <span
                          key={franquicia}
                          className={`rounded-full px-3 py-1.5 transition ${
                            marca === franquicia
                              ? "bg-emerald-950 text-white"
                              : "bg-[#DCE9DF]"
                          }`}
                        >
                          {franquicia}
                        </span>
                      )
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="numero-tarjeta"
                      className="text-sm font-semibold text-emerald-950"
                    >
                      Número de tarjeta
                    </label>

                    <input
                      id="numero-tarjeta"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={numeroTarjeta}
                      onChange={(evento) =>
                        cambiarTarjeta(evento.target.value)
                      }
                      placeholder="Número de tarjeta"
                      className={claseInput}
                    />

                    <p className="mt-1 text-xs text-gray-500">
                      Franquicia detectada: {marca || "sin identificar"}
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="titular-tarjeta"
                      className="text-sm font-semibold text-emerald-950"
                    >
                      Nombre del titular
                    </label>

                    <input
                      id="titular-tarjeta"
                      type="text"
                      autoComplete="off"
                      value={titular}
                      onChange={(evento) => setTitular(evento.target.value)}
                      placeholder="Nombre como aparece en la tarjeta"
                      className={claseInput}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="vencimiento-tarjeta"
                        className="text-sm font-semibold text-emerald-950"
                      >
                        Fecha de vencimiento
                      </label>

                      <input
                        id="vencimiento-tarjeta"
                        type="month"
                        autoComplete="off"
                        value={vencimiento}
                        onChange={(evento) =>
                          setVencimiento(evento.target.value)
                        }
                        className={claseInput}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cvv-tarjeta"
                        className="text-sm font-semibold text-emerald-950"
                      >
                        Código de seguridad
                      </label>

                      <input
                        id="cvv-tarjeta"
                        type="password"
                        inputMode="numeric"
                        autoComplete="off"
                        value={cvv}
                        onChange={(evento) =>
                          setCvv(
                            evento.target.value.replace(/\D/g, "").slice(0, 4)
                          )
                        }
                        placeholder="CVV"
                        className={claseInput}
                      />
                    </div>
                  </div>
                </>
              )}

              {(metodo === "nequi" || metodo === "daviplata") && (
                <div>
                  <h2 className="text-lg font-bold text-emerald-950">
                    {metodo === "nequi"
                      ? "Pago con Nequi"
                      : "Pago con Daviplata"}
                  </h2>

                  <label
                    htmlFor="celular-pago"
                    className="mt-5 block text-sm font-semibold text-emerald-950"
                  >
                    Número celular
                  </label>

                  <input
                    id="celular-pago"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="off"
                    value={celular}
                    onChange={(evento) =>
                      setCelular(
                        evento.target.value.replace(/\D/g, "").slice(0, 10)
                      )
                    }
                    placeholder="Número de 10 dígitos"
                    className={claseInput}
                  />

                  <p className="mt-2 text-xs text-gray-500">
                    Ingresa 10 dígitos que inicien por 3. No solicitamos
                    claves ni códigos.
                  </p>
                </div>
              )}

              {metodo === "pse" && (
                <div>
                  <h2 className="text-lg font-bold text-emerald-950">
                    Pago mediante PSE
                  </h2>

                  <label
                    htmlFor="banco-pse"
                    className="mt-5 block text-sm font-semibold text-emerald-950"
                  >
                    Entidad bancaria
                  </label>

                  <select
                    id="banco-pse"
                    value={banco}
                    onChange={(evento) => setBanco(evento.target.value)}
                    className={claseInput}
                  >
                    <option value="">Selecciona un banco</option>

                    {BANCOS.map(([valor, nombre]) => (
                      <option key={valor} value={valor}>
                        {nombre}
                      </option>
                    ))}
                  </select>

                  <p className="mt-2 text-xs text-gray-500">
                    No solicitamos usuarios, contraseñas ni credenciales
                    bancarias.
                  </p>
                </div>
              )}

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={procesando}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-950 px-5 py-3.5 font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {procesando ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/50 border-t-white" />
                    Iniciando procesamiento...
                  </>
                ) : (
                  "Confirmar método de pago"
                )}
              </button>

              <p className="text-center text-xs leading-5 text-gray-500">
                Pedido #{pedidoId} · El servidor confirma el estado del pago.
                Este entorno académico no realiza cobros bancarios reales.
              </p>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}

export default AzyraPay;
