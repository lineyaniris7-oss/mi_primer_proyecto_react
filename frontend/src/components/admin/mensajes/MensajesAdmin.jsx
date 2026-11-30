
import { useEffect, useMemo, useState } from "react";

import {
  listarMensajesAPI,
  responderMensajeAPI,
  eliminarMensajeAPI,
  eliminarRespuestaAPI,
} from "../../../services/mensajeService";

import { obtenerSesion } from "../../../services/authService";

function MensajesAdmin() {
  const sesion = obtenerSesion();
  const esAdministrador = sesion?.usuario?.rol === "Administrador";

  const [mensajes, setMensajes] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todas");
  const [mensajeSeleccionado, setMensajeSeleccionado] = useState(null);
  const [respuesta, setRespuesta] = useState("");

  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [error, setError] = useState("");
  const [mensajeExito, setMensajeExito] = useState("");

  // CARGAR MENSAJES
  const cargarMensajes = async () => {
    try {
      setCargando(true);
      setError("");

      const datos = await listarMensajesAPI();
      const lista = datos || [];

      setMensajes(lista);

      if (mensajeSeleccionado) {
        const actualizado = lista.find(
          (mensaje) => mensaje.id === mensajeSeleccionado.id
        );

        setMensajeSeleccionado(actualizado || null);
      }
    } catch (err) {
      setError(err.message || "No fue posible cargar los mensajes.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarMensajes();
  }, []);

  // FILTRAR MENSAJES
  const mensajesFiltrados = useMemo(() => {
    return mensajes.filter((mensaje) => {
      const texto = busqueda.toLowerCase();

      const coincideBusqueda = [
        mensaje.usuario_nombre,
        mensaje.usuario_correo,
        mensaje.asunto,
        mensaje.contenido,
      ].some((valor) =>
        String(valor || "").toLowerCase().includes(texto)
      );

      const coincideEstado =
        filtroEstado === "todas" ||
        mensaje.estado === filtroEstado;

      return coincideBusqueda && coincideEstado;
    });
  }, [mensajes, busqueda, filtroEstado]);

  const pendientes = mensajes.filter(
    (mensaje) => mensaje.estado === "pendiente"
  ).length;

  const contestados = mensajes.filter(
    (mensaje) => mensaje.estado === "respondido"
  ).length;

  // ENVIAR RESPUESTA
  const manejarRespuesta = async (e) => {
    e.preventDefault();

    if (!mensajeSeleccionado || !respuesta.trim()) {
      return;
    }

    try {
      setEnviando(true);
      setError("");
      setMensajeExito("");

      const actualizado = await responderMensajeAPI(
        mensajeSeleccionado.id,
        {
          contenido: respuesta.trim(),
        }
      );

      setMensajes((anteriores) =>
        anteriores.map((mensaje) =>
          mensaje.id === actualizado.id
            ? actualizado
            : mensaje
        )
      );

      setMensajeSeleccionado(actualizado);

      setRespuesta("");
      setMensajeExito("Respuesta enviada correctamente.");
    } catch (err) {
      setError(err.message || "No fue posible enviar la respuesta.");
    } finally {
      setEnviando(false);
    }
  };

  // ELIMINAR MENSAJE
  const manejarEliminarMensaje = async () => {
    if (!mensajeSeleccionado || !esAdministrador) {
      return;
    }

    const confirmar = window.confirm(
      "¿Estás segura de eliminar este mensaje y todo su historial de respuestas? Esta acción no se puede deshacer."
    );

    if (!confirmar) return;

    try {
      setEliminando(true);
      setError("");
      setMensajeExito("");

      await eliminarMensajeAPI(mensajeSeleccionado.id);

      setMensajes((anteriores) =>
        anteriores.filter(
          (mensaje) => mensaje.id !== mensajeSeleccionado.id
        )
      );

      setMensajeSeleccionado(null);
      setRespuesta("");

      setMensajeExito("Mensaje eliminado correctamente.");
    } catch (err) {
      setError(err.message || "No fue posible eliminar el mensaje.");
    } finally {
      setEliminando(false);
    }
  };

  // ELIMINAR RESPUESTA
  const manejarEliminarRespuesta = async (respuestaId) => {
    if (!mensajeSeleccionado || !esAdministrador) {
      return;
    }

    const confirmar = window.confirm(
      "¿Estás segura de eliminar esta respuesta?"
    );

    if (!confirmar) return;

    try {
      setEliminando(true);
      setError("");
      setMensajeExito("");

      const actualizado = await eliminarRespuestaAPI(
        mensajeSeleccionado.id,
        respuestaId
      );

      setMensajes((anteriores) =>
        anteriores.map((mensaje) =>
          mensaje.id === actualizado.id
            ? actualizado
            : mensaje
        )
      );

      setMensajeSeleccionado(actualizado);

      setMensajeExito("Respuesta eliminada correctamente.");
    } catch (err) {
      setError(err.message || "No fue posible eliminar la respuesta.");
    } finally {
      setEliminando(false);
    }
  };

  // FORMATEAR FECHA
  const formatearFecha = (fecha) => {
    if (!fecha) return "Fecha no disponible";

    return new Date(fecha).toLocaleString("es-CO", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  if (cargando) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-700" />
        <p className="text-sm font-medium text-emerald-900">
          Cargando mensajes...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* ENCABEZADO */}
      <div className="relative overflow-hidden rounded-3xl bg-emerald-950 p-6 text-white shadow-lg sm:p-8">
        <div className="absolute -right-10 -top-12 h-44 w-44 rounded-full border-[22px] border-amber-400/10" />
        <div className="absolute -bottom-16 right-32 h-36 w-36 rounded-full bg-emerald-800/40" />

        <div className="relative z-10">
          <span className="mb-3 inline-block rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
            Administración
          </span>

          <h2 className="text-2xl font-bold sm:text-3xl">
            Mensajes y sugerencias
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-relaxed text-emerald-100">
            Consulta las inquietudes de los usuarios y responde sus mensajes.
          </p>

          <div className="mt-4 h-1 w-16 rounded-full bg-amber-400" />
        </div>
      </div>

      {/* RESUMEN */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-gray-500">
              Total de mensajes
            </p>

            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCE9DF] text-lg text-emerald-900">
              ✉
            </span>
          </div>

          <p className="mt-3 text-3xl font-bold text-emerald-950">
            {mensajes.length}
          </p>

          <div className="mt-3 h-1 w-full rounded-full bg-[#DCE9DF]" />
        </div>

        <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-gray-500">
              Pendientes
            </p>

            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-lg text-amber-800">
              ◷
            </span>
          </div>

          <p className="mt-3 text-3xl font-bold text-amber-600">
            {pendientes}
          </p>

          <div className="mt-3 h-1 w-full rounded-full bg-amber-100" />
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-gray-500">
              Contestados
            </p>

            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-lg text-emerald-800">
              ✓
            </span>
          </div>

          <p className="mt-3 text-3xl font-bold text-emerald-700">
            {contestados}
          </p>

          <div className="mt-3 h-1 w-full rounded-full bg-emerald-100" />
        </div>
      </div>

      {/* CONTENIDO */}
      <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">

        {/* ERRORES Y ÉXITO */}
        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {mensajeExito && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-[#DCE9DF] p-3 text-sm font-medium text-emerald-900">
            {mensajeExito}
          </div>
        )}

        {/* BUSCADOR */}
        <div className="mb-4">
          <label
            htmlFor="buscar-mensaje"
            className="mb-2 block text-sm font-semibold text-emerald-950"
          >
            Buscar mensajes
          </label>

          <input
            id="buscar-mensaje"
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por cliente, correo, asunto o contenido..."
            className="w-full rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm text-emerald-950 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        {/* FILTROS */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {[
            { valor: "todas", texto: "Todos" },
            { valor: "pendiente", texto: "Pendientes" },
            { valor: "respondido", texto: "Contestados" },
          ].map((opcion) => (
            <button
              key={opcion.valor}
              type="button"
              onClick={() => setFiltroEstado(opcion.valor)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                filtroEstado === opcion.valor
                  ? "bg-emerald-950 text-white shadow-sm"
                  : "border border-emerald-100 bg-white text-emerald-900 hover:bg-emerald-50"
              }`}
            >
              {opcion.texto}
            </button>
          ))}

          <button
            type="button"
            onClick={cargarMensajes}
            className="ml-auto rounded-xl border border-emerald-700 px-4 py-2 text-xs font-bold text-emerald-800 transition hover:bg-[#DCE9DF]"
          >
            ↻ Actualizar
          </button>
        </div>

        {/* LISTA Y DETALLE */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

          {/* BANDEJA DE ENTRADA */}
          <div className="min-w-0 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-emerald-950">
                Bandeja de entrada
              </h3>

              <span className="rounded-full bg-[#DCE9DF] px-3 py-1 text-xs font-bold text-emerald-950">
                {mensajesFiltrados.length}
              </span>
            </div>

            {mensajesFiltrados.length === 0 ? (
              <div className="rounded-2xl border border-emerald-100 bg-[#DCE9DF]/40 p-8 text-center">
                <p className="text-sm font-semibold text-emerald-950">
                  No se encontraron mensajes.
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Intenta modificar la búsqueda o los filtros.
                </p>
              </div>
            ) : (
              mensajesFiltrados.map((mensaje) => {
                const estaPendiente = mensaje.estado === "pendiente";

                return (
                  <button
                    key={mensaje.id}
                    type="button"
                    onClick={() => {
                      setMensajeSeleccionado(mensaje);
                      setRespuesta("");
                      setMensajeExito("");
                      setError("");
                    }}
                    className={`w-full rounded-2xl border bg-white p-4 text-left transition hover:border-emerald-400 hover:shadow-sm ${
                      mensajeSeleccionado?.id === mensaje.id
                        ? "border-emerald-600 bg-[#DCE9DF]/30 ring-2 ring-emerald-100"
                        : "border-emerald-100"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-emerald-950">
                          {mensaje.asunto}
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-700">
                          {mensaje.usuario_nombre || "Usuario"}
                        </p>

                        <p className="truncate text-xs text-gray-400">
                          {mensaje.usuario_correo}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold ${
                          estaPendiente
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {estaPendiente ? "Pendiente" : "Contestado"}
                      </span>
                    </div>

                    <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-gray-500">
                      {mensaje.contenido}
                    </p>

                    <p className="mt-3 border-t border-emerald-50 pt-2 text-xs text-gray-400">
                      {formatearFecha(mensaje.creado_en)}
                    </p>
                  </button>
                );
              })
            )}
          </div>

          {/* DETALLE DEL MENSAJE */}
          <div className="min-w-0 overflow-hidden rounded-2xl border border-emerald-100 bg-white">

            {!mensajeSeleccionado ? (
              <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
                <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#DCE9DF] text-2xl text-emerald-900">
                  ✉
                </span>

                <p className="font-semibold text-emerald-950">
                  Selecciona un mensaje
                </p>

                <p className="mt-1 text-sm text-gray-400">
                  Aquí podrás consultar la conversación y responder al usuario.
                </p>
              </div>
            ) : (
              <div className="space-y-5">

                {/* ENCABEZADO DEL DETALLE */}
                <div className="bg-emerald-950 p-5 text-white">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="text-lg font-bold">
                      {mensajeSeleccionado.asunto}
                    </h3>

                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                        mensajeSeleccionado.estado === "pendiente"
                          ? "bg-amber-400 text-emerald-950"
                          : "bg-emerald-200 text-emerald-950"
                      }`}
                    >
                      {mensajeSeleccionado.estado === "pendiente"
                        ? "Pendiente"
                        : "Contestado"}
                    </span>
                  </div>

                  <p className="mt-3 text-sm font-medium text-emerald-100">
                    {mensajeSeleccionado.usuario_nombre}
                  </p>

                  <p className="text-xs text-emerald-200">
                    {mensajeSeleccionado.usuario_correo}
                  </p>

                  {esAdministrador && (
                    <button
                      type="button"
                      onClick={manejarEliminarMensaje}
                      disabled={eliminando}
                      className="mt-4 rounded-lg border border-red-300/40 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-200 transition hover:bg-red-500/20 disabled:opacity-50"
                    >
                      {eliminando ? "Eliminando..." : "Eliminar mensaje"}
                    </button>
                  )}
                </div>

                <div className="space-y-5 p-5">

                  {/* MENSAJE ORIGINAL */}
                  <div className="rounded-xl border border-emerald-100 bg-[#DCE9DF]/40 p-4">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-emerald-800">
                      Mensaje del cliente
                    </p>

                    <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
                      {mensajeSeleccionado.contenido}
                    </p>

                    <p className="mt-3 text-xs text-gray-400">
                      {formatearFecha(mensajeSeleccionado.creado_en)}
                    </p>
                  </div>

                  {/* HISTORIAL */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-emerald-950">
                        Historial de respuestas
                      </h4>

                      <span className="text-xs text-gray-400">
                        {mensajeSeleccionado.respuestas?.length || 0} respuestas
                      </span>
                    </div>

                    {mensajeSeleccionado.respuestas?.length > 0 ? (
                      mensajeSeleccionado.respuestas.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-xl border border-emerald-100 bg-white p-4"
                        >
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            {esAdministrador && (
                              <p className="text-xs font-bold text-emerald-800">
                                {item.autor_nombre || "Usuario no disponible"}
                              </p>
                            )}

                            {esAdministrador && (
                              <button
                                type="button"
                                onClick={() =>
                                  manejarEliminarRespuesta(item.id)
                                }
                                disabled={eliminando}
                                className="text-xs font-bold text-red-600 transition hover:text-red-800 disabled:opacity-50"
                              >
                                Eliminar respuesta
                              </button>
                            )}
                          </div>

                          <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
                            {item.contenido}
                          </p>

                          <p className="mt-3 text-xs text-gray-400">
                            {formatearFecha(item.creado_en)}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-400">
                        Este mensaje todavía no tiene respuestas.
                      </p>
                    )}
                  </div>

                  {/* RESPONDER */}
                  <form
                    onSubmit={manejarRespuesta}
                    className="space-y-3 border-t border-emerald-100 pt-5"
                  >
                    <label className="block text-sm font-bold text-emerald-950">
                      Escribir una respuesta
                    </label>

                    <textarea
                      value={respuesta}
                      onChange={(e) => setRespuesta(e.target.value)}
                      rows={4}
                      maxLength={3000}
                      placeholder="Escribe aquí tu respuesta al cliente..."
                      className="w-full resize-y rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm text-emerald-950 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-gray-400">
                        {respuesta.length}/3000 caracteres
                      </span>

                      <button
                        type="submit"
                        disabled={enviando || !respuesta.trim()}
                        className="rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {enviando ? "Enviando..." : "Enviar respuesta"}
                      </button>
                    </div>
                  </form>

                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MensajesAdmin;
