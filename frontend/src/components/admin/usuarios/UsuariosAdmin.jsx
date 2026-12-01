
import { useEffect, useMemo, useState } from "react";
import {
  FaLock,
  FaEye,
  FaEyeSlash,
  FaCircleCheck,
  FaRegCircle,
} from "react-icons/fa6";

import UsuariosTabla from "./UsuariosTabla";

import {
  listarUsuariosAPI,
  crearUsuarioAPI,
  cambiarEstadoUsuarioAPI,
  cambiarRolUsuarioAPI,
  eliminarUsuarioAPI,
  listarPermisosUsuarioAPI,
  actualizarPermisoUsuarioAPI,
  restaurarPermisoUsuarioAPI,
} from "../../../services/usuarioService";

import {
  listarRolesAPI,
  listarPermisosAPI,
} from "../../../services/rolService";

import {
  reglasPassword,
  validarPassword,
  validarConfirmacion,
} from "../../../utils/validaciones";

const PERMISOS_ADMIN_PROTEGIDOS = [
  "usuarios.crear",
  "usuarios.leer",
  "usuarios.actualizar",
  "usuarios.eliminar",
  "roles.crear",
  "roles.leer",
  "roles.actualizar",
  "permisos.crear",
  "permisos.leer",
];

const FORMULARIO_INICIAL = {
  nombre: "",
  apellido: "",
  correo: "",
  password: "",
  confirmacion: "",
  rol: "",
  tipo_documento: "",
  numero_documento: "",
  direccion: "",
  telefono: "",
};

const LIMITES = {
  nombre: 30,
  apellido: 40,
  correo: 60,
  password: 64,
  confirmacion: 64,
  tipo_documento: 2,
  numero_documento: 12,
  direccion: 80,
  telefono: 10,
};

const agruparPorModulo = (permisos) => {
  return permisos.reduce((grupos, permiso) => {
    if (!grupos[permiso.modulo]) {
      grupos[permiso.modulo] = [];
    }

    grupos[permiso.modulo].push(permiso);
    return grupos;
  }, {});
};

const esAdministrador = (rol) =>
  rol?.trim().toLowerCase() === "administrador";

const esPermisoProtegido = (permiso) =>
  PERMISOS_ADMIN_PROTEGIDOS.includes(
    `${permiso.modulo}.${permiso.accion}`
  );

// VALIDAR FORMATO DEL CORREO

const validarCorreo = (correo) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.trim());
};

// VALIDAR LONGITUD DE LOS CAMPOS

const validarLongitud = (valor, minimo, maximo) => {
  const longitud = valor.trim().length;

  return longitud >= minimo && longitud <= maximo;
};

// VALIDAR TELÉFONO

const validarTelefono = (telefono) => {
  return /^\d{10}$/.test(telefono.trim());
};

function UsuariosAdmin() {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [catalogoPermisos, setCatalogoPermisos] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [cargandoCatalogo, setCargandoCatalogo] = useState(false);
  const [actualizando, setActualizando] = useState(null);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [busqueda, setBusqueda] = useState("");
  const [filtroRol, setFiltroRol] = useState("Todos");

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [creando, setCreando] = useState(false);
  const [mostrarPassword, setMostrarPassword] = useState(false);

  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);

  const [modosCrear, setModosCrear] = useState({});
  const [seleccionCrear, setSeleccionCrear] = useState({});

  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);
  const [permisosUsuario, setPermisosUsuario] = useState([]);
  const [modosUsuario, setModosUsuario] = useState({});
  const [seleccionUsuario, setSeleccionUsuario] = useState({});
  const [cargandoPermisos, setCargandoPermisos] = useState(false);
  const [guardandoModulo, setGuardandoModulo] = useState(null);

  // ==========================================
  // VALIDACIONES DE CONTRASEÑA EN TIEMPO REAL
  // ==========================================

  const requisitosPassword = useMemo(() => {
    return [
      ...reglasPassword(
        formulario.password,
        formulario.nombre,
        formulario.apellido
      ),
      {
        texto: "Las contraseñas coinciden",
        cumple:
          formulario.confirmacion !== "" &&
          formulario.password === formulario.confirmacion,
      },
    ];
  }, [
    formulario.password,
    formulario.confirmacion,
    formulario.nombre,
    formulario.apellido,
  ]);

  const passwordValida =
    formulario.password !== "" &&
    formulario.password.length <= LIMITES.password &&
    validarPassword(
      formulario.password,
      formulario.nombre,
      formulario.apellido
    ) === "";

  const confirmacionValida =
    formulario.confirmacion !== "" &&
    formulario.confirmacion.length <= LIMITES.confirmacion &&
    validarConfirmacion(
      formulario.password,
      formulario.confirmacion
    ) === "";

  // ==========================================
  // CERRAR MODAL DE CREACIÓN
  // ==========================================

  const cerrarFormulario = () => {
    if (creando) return;

    setMostrarFormulario(false);
    setError("");
    setMostrarPassword(false);
    setFormulario({
      ...FORMULARIO_INICIAL,
      rol: roles[0]?.nombre || "",
    });
    setModosCrear({});
    setSeleccionCrear({});
  };

  // ==========================================
  // CARGAR USUARIOS
  // ==========================================

  const cargarUsuarios = async () => {
    try {
      setCargando(true);
      setError("");

      const datos = await listarUsuariosAPI();
      setUsuarios(datos);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  // ==========================================
  // CARGAR ROLES
  // ==========================================

  const cargarRoles = async () => {
    try {
      const datos = await listarRolesAPI();
      const rolesActivos = datos.filter((rol) => rol.activo);

      setRoles(rolesActivos);

      setFormulario((actual) => ({
        ...actual,
        rol: actual.rol || rolesActivos[0]?.nombre || "",
      }));
    } catch (err) {
      setError(err.message);
    }
  };

  // ==========================================
  // CARGAR CATÁLOGO REAL DE PERMISOS
  // ==========================================

  const cargarCatalogoPermisos = async () => {
    try {
      setCargandoCatalogo(true);

      const datos = await listarPermisosAPI();

      setCatalogoPermisos(Array.isArray(datos) ? datos : []);
    } catch (err) {
      setError(
        `No se pudo cargar el catálogo de permisos: ${err.message}`
      );
    } finally {
      setCargandoCatalogo(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
    cargarRoles();
    cargarCatalogoPermisos();
  }, []);

  // ==========================================
  // AGRUPAR CATÁLOGO
  // ==========================================

  const catalogoAgrupado = useMemo(
    () => agruparPorModulo(catalogoPermisos),
    [catalogoPermisos]
  );

  // ==========================================
  // FILTRAR USUARIOS
  // ==========================================

  const usuariosFiltrados = useMemo(() => {
    return usuarios.filter((usuario) => {
      const termino = busqueda.trim().toLowerCase();

      const coincideBusqueda =
        (usuario.nombre || "").toLowerCase().includes(termino) ||
        (usuario.correo || "").toLowerCase().includes(termino);

      const coincideRol =
        filtroRol === "Todos" || usuario.rol === filtroRol;

      return coincideBusqueda && coincideRol;
    });
  }, [usuarios, busqueda, filtroRol]);

  // ==========================================
  // PREPARAR PERMISOS PARA USUARIO EXISTENTE
  // ==========================================

  const prepararPermisosUsuario = (permisos) => {
    const modos = {};
    const seleccion = {};
    const grupos = agruparPorModulo(permisos);

    Object.entries(grupos).forEach(([modulo, acciones]) => {
      const personalizados = acciones.filter(
        (permiso) => permiso.personalizado
      );

      if (personalizados.length === 0) {
        modos[modulo] = "heredar";
      } else if (
        personalizados.length === acciones.length &&
        acciones.every((permiso) => !permiso.permitido)
      ) {
        modos[modulo] = "ninguno";
      } else {
        modos[modulo] = "personalizado";
      }

      seleccion[modulo] = acciones
        .filter((permiso) => permiso.permitido)
        .map((permiso) => permiso.accion);
    });

    setModosUsuario(modos);
    setSeleccionUsuario(seleccion);
  };

  // ==========================================
  // CAMBIOS DEL FORMULARIO
  // ==========================================

  const manejarCambioFormulario = (e) => {
    const { name, value } = e.target;

    setFormulario((actual) => ({
      ...actual,
      [name]: value,
    }));
  };

  // ==========================================
  // CAMBIAR MODALIDAD DE PERMISOS AL CREAR
  // ==========================================

  const cambiarModoCrear = (modulo, modo) => {
    setModosCrear((actual) => ({
      ...actual,
      [modulo]: modo,
    }));

    if (modo === "personalizado") {
      const rolSeleccionado = roles.find(
        (rol) => rol.nombre === formulario.rol
      );

      const permisosRol = rolSeleccionado?.permisos || [];

      setSeleccionCrear((actual) => ({
        ...actual,
        [modulo]: permisosRol
          .filter((permiso) => permiso.modulo === modulo)
          .map((permiso) => permiso.accion),
      }));
    }
  };

  const cambiarSeleccionCrear = (modulo, accion, checked) => {
    setSeleccionCrear((actual) => {
      const acciones = actual[modulo] || [];

      return {
        ...actual,
        [modulo]: checked
          ? [...new Set([...acciones, accion])]
          : acciones.filter((item) => item !== accion),
      };
    });
  };

  // ==========================================
  // VALIDAR CAMPOS DEL FORMULARIO
  // ==========================================

  const validarFormulario = () => {
    if (!validarLongitud(formulario.nombre, 2, LIMITES.nombre)) {
      return "El nombre debe tener entre 2 y 30 caracteres.";
    }

    if (!validarLongitud(formulario.apellido, 2, LIMITES.apellido)) {
      return "El apellido debe tener entre 2 y 40 caracteres.";
    }

    if (
      !formulario.correo.trim() ||
      formulario.correo.trim().length > LIMITES.correo
    ) {
      return "El correo electrónico es obligatorio y no puede superar los 60 caracteres.";
    }

    if (!validarCorreo(formulario.correo)) {
      return "Ingresa un correo electrónico válido. Ejemplo: usuario@gmail.com";
    }

    if (formulario.password.length > LIMITES.password) {
      return "La contraseña no puede superar los 64 caracteres.";
    }

    if (formulario.confirmacion.length > LIMITES.confirmacion) {
      return "La confirmación de contraseña no puede superar los 64 caracteres.";
    }

    const errorPassword = validarPassword(
      formulario.password,
      formulario.nombre,
      formulario.apellido
    );

    if (errorPassword) {
      return `La contraseña no es válida: ${errorPassword}`;
    }

    const errorConfirmacion = validarConfirmacion(
      formulario.password,
      formulario.confirmacion
    );

    if (errorConfirmacion) {
      return errorConfirmacion;
    }

    if (!formulario.rol) {
      return "Debes seleccionar un rol para el usuario.";
    }

    const esCliente =
      formulario.rol.trim().toLowerCase() === "cliente";

    if (esCliente) {
      if (
        !formulario.tipo_documento.trim() ||
        formulario.tipo_documento.trim().length > LIMITES.tipo_documento
      ) {
        return "El tipo de documento es obligatorio y admite máximo 2 caracteres.";
      }

      if (
        !formulario.numero_documento.trim() ||
        formulario.numero_documento.trim().length > LIMITES.numero_documento
      ) {
        return "El número de documento es obligatorio y admite máximo 12 caracteres.";
      }

      if (
        !formulario.direccion.trim() ||
        formulario.direccion.trim().length > LIMITES.direccion
      ) {
        return "La dirección es obligatoria y admite máximo 80 caracteres.";
      }

      if (!validarTelefono(formulario.telefono)) {
        return "El teléfono debe contener exactamente 10 dígitos numéricos.";
      }
    }

    return "";
  };

  // ==========================================
  // CREAR USUARIO Y ASIGNAR PERMISOS
  // ==========================================

  const crearUsuario = async (e) => {
    e.preventDefault();

    const errorValidacion = validarFormulario();

    if (errorValidacion) {
      setError(errorValidacion);
      return;
    }

    if (catalogoPermisos.length === 0) {
      setError("No se ha podido cargar el catálogo de permisos.");
      return;
    }

    const esCliente =
      formulario.rol.trim().toLowerCase() === "cliente";

    let nuevoUsuario = null;

    try {
      setCreando(true);
      setError("");
      setMensaje("");

      const datosUsuario = {
        nombre: formulario.nombre.trim(),
        apellido: formulario.apellido.trim(),
        correo: formulario.correo.trim().toLowerCase(),
        password: formulario.password,
        rol: formulario.rol,
      };

      if (esCliente) {
        datosUsuario.tipo_documento =
          formulario.tipo_documento.trim();
        datosUsuario.numero_documento =
          formulario.numero_documento.trim();
        datosUsuario.direccion =
          formulario.direccion.trim();
        datosUsuario.telefono =
          formulario.telefono.trim();
      }

      nuevoUsuario = await crearUsuarioAPI(datosUsuario);

      const permisosIniciales = await listarPermisosUsuarioAPI(
        nuevoUsuario.id
      );

      const grupos = agruparPorModulo(permisosIniciales);

      for (const [modulo, permisos] of Object.entries(grupos)) {
        const modo = modosCrear[modulo] || "heredar";

        if (modo === "heredar") {
          continue;
        }

        const accionesSeleccionadas = seleccionCrear[modulo] || [];

        for (const permiso of permisos) {
          let permitido = false;

          if (modo === "personalizado") {
            permitido = accionesSeleccionadas.includes(
              permiso.accion
            );
          }

          if (
            esAdministrador(formulario.rol) &&
            esPermisoProtegido(permiso)
          ) {
            permitido = true;
          }

          await actualizarPermisoUsuarioAPI(
            nuevoUsuario.id,
            permiso.permiso_id,
            permitido
          );
        }
      }

      setFormulario({
        ...FORMULARIO_INICIAL,
        rol: roles[0]?.nombre || "",
      });

      setModosCrear({});
      setSeleccionCrear({});
      setMostrarPassword(false);
      setMostrarFormulario(false);

      await cargarUsuarios();

      setMensaje(
        `Usuario ${nuevoUsuario.correo} creado y configurado correctamente.`
      );
    } catch (err) {
      if (nuevoUsuario?.id) {
        setError(
          `El usuario fue creado con el ID ${nuevoUsuario.id}, pero hubo un problema al configurar sus permisos: ${err.message}. Puedes abrir sus permisos y completar la configuración.`
        );

        await cargarUsuarios();
      } else {
        setError(err.message);
      }
    } finally {
      setCreando(false);
    }
  };

  // ==========================================
  // ACTIVAR O DESACTIVAR USUARIO
  // ==========================================

  const cambiarEstado = async (usuario) => {
    const nuevoEstado = !usuario.activo;
    const accion = nuevoEstado ? "activar" : "desactivar";

    const confirmar = window.confirm(
      `¿Estás segura de que deseas ${accion} a ${usuario.correo}?`
    );

    if (!confirmar) return;

    try {
      setActualizando(usuario.id);
      setError("");
      setMensaje("");

      const respuesta = await cambiarEstadoUsuarioAPI(
        usuario.id,
        nuevoEstado
      );

      setUsuarios((actuales) =>
        actuales.map((item) =>
          item.id === usuario.id
            ? { ...item, activo: respuesta.activo }
            : item
        )
      );

      setMensaje(
        respuesta.mensaje || "Estado actualizado correctamente."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setActualizando(null);
    }
  };

  // ==========================================
  // CAMBIAR ROL
  // ==========================================

  const cambiarRol = async (usuario, nuevoRol) => {
    if (nuevoRol === usuario.rol) return;

    const confirmar = window.confirm(
      `¿Deseas cambiar el rol de ${usuario.correo} a ${nuevoRol}?`
    );

    if (!confirmar) return;

    try {
      setActualizando(usuario.id);
      setError("");
      setMensaje("");

      const respuesta = await cambiarRolUsuarioAPI(
        usuario.id,
        nuevoRol
      );

      const usuarioActualizado = {
        ...usuario,
        rol: respuesta.rol || nuevoRol,
      };

      setUsuarios((actuales) =>
        actuales.map((item) =>
          item.id === usuario.id ? usuarioActualizado : item
        )
      );

      if (usuarioSeleccionado?.id === usuario.id) {
        setUsuarioSeleccionado(usuarioActualizado);
        await cargarPermisos(usuarioActualizado);
      }

      setMensaje(
        respuesta.mensaje || "Rol actualizado correctamente."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setActualizando(null);
    }
  };

  // ==========================================
  // ELIMINAR USUARIO
  // ==========================================

  const eliminarUsuario = async (usuario) => {
    const confirmar = window.confirm(
      `¿Estás segura de que deseas eliminar la cuenta de ${usuario.correo}? Esta acción no se puede deshacer.`
    );

    if (!confirmar) return;

    try {
      setActualizando(usuario.id);
      setError("");
      setMensaje("");

      const respuesta = await eliminarUsuarioAPI(usuario.id);

      setUsuarios((actuales) =>
        actuales.filter((item) => item.id !== usuario.id)
      );

      if (usuarioSeleccionado?.id === usuario.id) {
        setUsuarioSeleccionado(null);
        setPermisosUsuario([]);
        setModosUsuario({});
        setSeleccionUsuario({});
      }

      setMensaje(
        respuesta.mensaje || "Usuario eliminado correctamente."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setActualizando(null);
    }
  };

  // ==========================================
  // CONSULTAR PERMISOS DE UN USUARIO
  // ==========================================

  const cargarPermisos = async (usuario) => {
    try {
      setUsuarioSeleccionado(usuario);
      setCargandoPermisos(true);
      setPermisosUsuario([]);
      setModosUsuario({});
      setSeleccionUsuario({});
      setError("");
      setMensaje("");

      const datos = await listarPermisosUsuarioAPI(usuario.id);

      setPermisosUsuario(datos);
      prepararPermisosUsuario(datos);
    } catch (err) {
      setError(err.message);
      setUsuarioSeleccionado(null);
    } finally {
      setCargandoPermisos(false);
    }
  };

  // ==========================================
  // CERRAR MODAL DE PERMISOS
  // ==========================================

  const cerrarPermisos = () => {
    if (guardandoModulo) return;

    setUsuarioSeleccionado(null);
    setPermisosUsuario([]);
    setModosUsuario({});
    setSeleccionUsuario({});
    setError("");
    setMensaje("");
  };

  // ==========================================
  // CAMBIAR MODALIDAD DE UN MÓDULO EXISTENTE
  // ==========================================

  const cambiarModoUsuario = (modulo, modo) => {
    setModosUsuario((actual) => ({
      ...actual,
      [modulo]: modo,
    }));

    if (modo === "personalizado") {
      const accionesActuales = permisosUsuario
        .filter(
          (permiso) =>
            permiso.modulo === modulo && permiso.permitido
        )
        .map((permiso) => permiso.accion);

      setSeleccionUsuario((actual) => ({
        ...actual,
        [modulo]: accionesActuales,
      }));
    }
  };

  const cambiarSeleccionUsuario = (modulo, accion, checked) => {
    setSeleccionUsuario((actual) => {
      const acciones = actual[modulo] || [];

      return {
        ...actual,
        [modulo]: checked
          ? [...new Set([...acciones, accion])]
          : acciones.filter((item) => item !== accion),
      };
    });
  };

  // ==========================================
  // GUARDAR MODALIDAD DE UN MÓDULO
  // ==========================================

  const guardarModuloUsuario = async (modulo) => {
    if (!usuarioSeleccionado) return;

    const permisos = permisosUsuario.filter(
      (permiso) => permiso.modulo === modulo
    );

    const modo = modosUsuario[modulo] || "heredar";

    if (permisos.length === 0) return;

    try {
      setGuardandoModulo(modulo);
      setError("");
      setMensaje("");

      for (const permiso of permisos) {
        if (modo === "heredar") {
          if (permiso.personalizado) {
            await restaurarPermisoUsuarioAPI(
              usuarioSeleccionado.id,
              permiso.permiso_id
            );
          }

          continue;
        }

        let permitido =
          modo === "personalizado" &&
          (seleccionUsuario[modulo] || []).includes(
            permiso.accion
          );

        if (
          esAdministrador(usuarioSeleccionado.rol) &&
          esPermisoProtegido(permiso)
        ) {
          permitido = true;
        }

        if (
          permiso.personalizado &&
          permiso.permitido === permitido
        ) {
          continue;
        }

        await actualizarPermisoUsuarioAPI(
          usuarioSeleccionado.id,
          permiso.permiso_id,
          permitido
        );
      }

      const datos = await listarPermisosUsuarioAPI(
        usuarioSeleccionado.id
      );

      setPermisosUsuario(datos);
      prepararPermisosUsuario(datos);

      setMensaje(
        `Los permisos del módulo ${modulo} se actualizaron correctamente.`
      );
    } catch (err) {
      setError(err.message);

      try {
        const datos = await listarPermisosUsuarioAPI(
          usuarioSeleccionado.id
        );

        setPermisosUsuario(datos);
        prepararPermisosUsuario(datos);
      } catch {
        // Se conserva el error original.
      }
    } finally {
      setGuardandoModulo(null);
    }
  };

  // ==========================================
  // PERMISOS AGRUPADOS DEL USUARIO
  // ==========================================

  const permisosAgrupados = useMemo(
    () => agruparPorModulo(permisosUsuario),
    [permisosUsuario]
  );

  // ==========================================
  // CARGANDO
  // ==========================================

  if (cargando) {
    return (
      <div className="flex min-h-[300px] items-center justify-center rounded-3xl bg-white shadow-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-800" />
          <p className="text-sm font-medium text-emerald-900">
            Cargando usuarios...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // INTERFAZ
  // ==========================================

  return (
    <section className="space-y-6">
      {/* ENCABEZADO */}

      <div className="relative overflow-hidden rounded-3xl bg-emerald-950 px-6 py-8 shadow-md sm:px-8">
        <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-white/5" />
        <div className="absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-amber-400/5" />

        <div className="relative">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
            Administración
          </span>

          <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Gestión de usuarios
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-emerald-100 sm:text-base">
            Crea usuarios, asigna roles y administra sus permisos dentro de Azyra.
          </p>

          <div className="mt-5 h-1 w-16 rounded-full bg-amber-400" />
        </div>
      </div>

      {/* MENSAJES */}

      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {mensaje && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          <span>{mensaje}</span>
          <button
            type="button"
            onClick={() => setMensaje("")}
            className="font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* CONTENIDO PRINCIPAL */}

      <div className="space-y-5 rounded-3xl border border-emerald-100/70 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-bold text-emerald-950">
              Usuarios registrados
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Administra las cuentas, sus roles y sus permisos.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2">
              <span className="text-sm font-medium text-emerald-900">
                Total:
              </span>
              <span className="text-lg font-bold text-emerald-800">
                {usuarios.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setMostrarFormulario(true);
                setError("");
                setMensaje("");
                setFormulario((actual) => ({
                  ...FORMULARIO_INICIAL,
                  rol: actual.rol || roles[0]?.nombre || "",
                }));
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-950"
            >
              <span className="text-lg">+</span>
              Crear usuario
            </button>
          </div>
        </div>

        <div className="h-px bg-emerald-100" />

        {/* BÚSQUEDA Y FILTROS */}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="buscar-usuario"
              className="text-sm font-semibold text-emerald-950"
            >
              Buscar usuario
            </label>
            <input
              id="buscar-usuario"
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre o correo..."
              className="w-full rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="filtro-rol"
              className="text-sm font-semibold text-emerald-950"
            >
              Filtrar por rol
            </label>
            <select
              id="filtro-rol"
              value={filtroRol}
              onChange={(e) => setFiltroRol(e.target.value)}
              className="w-full rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            >
              <option value="Todos">Todos los roles</option>
              {roles.map((rol) => (
                <option key={rol.id} value={rol.nombre}>
                  {rol.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#DCE9DF]/60 px-4 py-3">
          <p className="text-sm text-emerald-900">
            Mostrando{" "}
            <span className="font-bold">{usuariosFiltrados.length}</span>{" "}
            de <span className="font-bold">{usuarios.length}</span> usuarios.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-emerald-100">
          <UsuariosTabla
            usuarios={usuariosFiltrados}
            roles={roles}
            onCambiarEstado={cambiarEstado}
            onCambiarRol={cambiarRol}
            onEliminar={eliminarUsuario}
            onGestionarPermisos={cargarPermisos}
            actualizando={actualizando}
          />
        </div>
      </div>

      {/* ====================================== */}
      {/* MODAL DE CREACIÓN DE USUARIO */}
      {/* ====================================== */}

      {mostrarFormulario && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-sm sm:p-6"
          onClick={cerrarFormulario}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-crear-usuario"
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto max-h-[calc(100vh-2rem)] w-full max-w-4xl overflow-y-auto rounded-3xl border border-emerald-100 bg-white shadow-2xl"
          >
            {/* CABECERA */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-emerald-100 bg-white px-5 py-4 sm:px-7">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                  Nuevo registro
                </span>
                <h3
                  id="titulo-crear-usuario"
                  className="mt-1 text-xl font-bold text-emerald-950"
                >
                  Crear usuario
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Completa los datos, selecciona un rol y configura sus permisos.
                </p>
              </div>

              <button
                type="button"
                onClick={cerrarFormulario}
                disabled={creando}
                aria-label="Cerrar formulario"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 text-lg font-bold text-gray-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            <div className="p-5 sm:p-7">
              <form onSubmit={crearUsuario} className="space-y-6">
                {/* DATOS DE LA CUENTA */}

                <div>
                  <h4 className="mb-4 text-sm font-bold text-emerald-950">
                    Datos de la cuenta
                  </h4>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {[
                      {
                        name: "nombre",
                        label: "Nombre",
                        placeholder: "Nombre del usuario",
                        type: "text",
                        maxLength: LIMITES.nombre,
                        minLength: 2,
                      },
                      {
                        name: "apellido",
                        label: "Apellido",
                        placeholder: "Apellido del usuario",
                        type: "text",
                        maxLength: LIMITES.apellido,
                        minLength: 2,
                      },
                      {
                        name: "correo",
                        label: "Correo electrónico",
                        placeholder: "usuario@correo.com",
                        type: "email",
                        maxLength: LIMITES.correo,
                      },
                    ].map((campo) => (
                      <div key={campo.name}>
                        <label
                          htmlFor={`crear-${campo.name}`}
                          className="mb-2 block text-sm font-semibold text-emerald-950"
                        >
                          {campo.label}
                        </label>
                        <input
                          id={`crear-${campo.name}`}
                          type={campo.type}
                          name={campo.name}
                          value={formulario[campo.name]}
                          onChange={manejarCambioFormulario}
                          maxLength={campo.maxLength}
                          minLength={campo.minLength}
                          required
                          placeholder={campo.placeholder}
                          disabled={creando}
                          autoComplete="off"
                          className="w-full rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-gray-100"
                        />
                        <p className="mt-1 text-xs text-gray-400">
                          {campo.name === "nombre"
                            ? "Máximo 30 caracteres"
                            : campo.name === "apellido"
                              ? "Máximo 40 caracteres"
                              : "Máximo 60 caracteres"}
                        </p>
                      </div>
                    ))}

                    {/* CONTRASEÑA */}

                    <div>
                      <label
                        htmlFor="crear-password"
                        className="mb-2 block text-sm font-semibold text-emerald-950"
                      >
                        Contraseña
                      </label>

                      <div className="relative">
                        <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                        <input
                          id="crear-password"
                          type={mostrarPassword ? "text" : "password"}
                          name="password"
                          value={formulario.password}
                          onChange={manejarCambioFormulario}
                          required
                          maxLength={LIMITES.password}
                          placeholder="Crea una contraseña segura"
                          disabled={creando}
                          autoComplete="new-password"
                          className="w-full rounded-xl border border-emerald-100 bg-white py-3 pl-11 pr-12 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-gray-100"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setMostrarPassword((actual) => !actual)
                          }
                          disabled={creando}
                          aria-label={
                            mostrarPassword
                              ? "Ocultar contraseña"
                              : "Mostrar contraseña"
                          }
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-emerald-700"
                        >
                          {mostrarPassword ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      </div>
                    </div>

                    {/* CONFIRMAR CONTRASEÑA */}

                    <div className="md:col-span-2">
                      <label
                        htmlFor="crear-confirmacion"
                        className="mb-2 block text-sm font-semibold text-emerald-950"
                      >
                        Confirmar contraseña
                      </label>

                      <div className="relative">
                        <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                        <input
                          id="crear-confirmacion"
                          type={mostrarPassword ? "text" : "password"}
                          name="confirmacion"
                          value={formulario.confirmacion}
                          onChange={manejarCambioFormulario}
                          required
                          maxLength={LIMITES.confirmacion}
                          placeholder="Escribe nuevamente la contraseña"
                          disabled={creando}
                          autoComplete="new-password"
                          className="w-full rounded-xl border border-emerald-100 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-gray-100"
                        />
                      </div>
                    </div>
                  </div>

                  {/* VALIDACIÓN VISUAL EN TIEMPO REAL */}

                  <div className="mt-4 rounded-2xl border border-emerald-100 bg-slate-50 p-4">
                    <h5 className="mb-3 text-sm font-bold text-emerald-950">
                      Seguridad de la contraseña
                    </h5>

                    <ul className="grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2">
                      {requisitosPassword.map((requisito) => (
                        <li
                          key={requisito.texto}
                          className={`flex items-center gap-2 text-sm transition-colors ${
                            requisito.cumple
                              ? "font-medium text-emerald-700"
                              : "text-gray-500"
                          }`}
                        >
                          {requisito.cumple ? (
                            <FaCircleCheck className="shrink-0" />
                          ) : (
                            <FaRegCircle className="shrink-0" />
                          )}
                          <span>{requisito.texto}</span>
                        </li>
                      ))}
                    </ul>

                    {formulario.password && !passwordValida && (
                      <p className="mt-3 text-xs text-amber-700">
                        Completa todos los requisitos para utilizar esta contraseña.
                      </p>
                    )}

                    {formulario.confirmacion && !confirmacionValida && (
                      <p className="mt-2 text-xs text-red-600">
                        Las contraseñas todavía no coinciden.
                      </p>
                    )}
                  </div>

                  <div className="mt-4">
                    <label className="mb-2 block text-sm font-semibold text-emerald-950">
                      Rol del usuario
                    </label>

                    <select
                      name="rol"
                      value={formulario.rol}
                      onChange={(e) => {
                        manejarCambioFormulario(e);
                        setModosCrear({});
                        setSeleccionCrear({});
                      }}
                      required
                      disabled={roles.length === 0 || creando}
                      className="w-full rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-gray-100"
                    >
                      <option value="">Seleccionar rol</option>
                      {roles.map((rol) => (
                        <option key={rol.id} value={rol.nombre}>
                          {rol.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* DATOS ESPECIALES DEL CLIENTE */}

                {formulario.rol.trim().toLowerCase() === "cliente" && (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
                    <h4 className="font-bold text-emerald-950">
                      Información del cliente
                    </h4>
                    <p className="mb-4 mt-1 text-xs text-gray-600">
                      Estos datos son obligatorios para crear el perfil de Cliente.
                    </p>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {[
                        {
                          name: "tipo_documento",
                          label: "Tipo de documento",
                          placeholder: "Ej. CC",
                          maxLength: LIMITES.tipo_documento,
                        },
                        {
                          name: "numero_documento",
                          label: "Número de documento",
                          placeholder: "Número de documento",
                          maxLength: LIMITES.numero_documento,
                        },
                        {
                          name: "direccion",
                          label: "Dirección",
                          placeholder: "Dirección de residencia",
                          maxLength: LIMITES.direccion,
                        },
                        {
                          name: "telefono",
                          label: "Teléfono",
                          placeholder: "Número de contacto",
                          maxLength: LIMITES.telefono,
                        },
                      ].map((campo) => (
                        <div key={campo.name}>
                          <label
                            htmlFor={`crear-${campo.name}`}
                            className="mb-2 block text-sm font-semibold text-emerald-950"
                          >
                            {campo.label}
                          </label>
                          <input
                            id={`crear-${campo.name}`}
                            name={campo.name}
                            type="text"
                            value={formulario[campo.name]}
                            onChange={manejarCambioFormulario}
                            maxLength={campo.maxLength}
                            required
                            disabled={creando}
                            placeholder={campo.placeholder}
                            inputMode={
                              campo.name === "telefono" ||
                              campo.name === "numero_documento"
                                ? "numeric"
                                : "text"
                            }
                            pattern={
                              campo.name === "telefono"
                                ? "\\d{10}"
                                : undefined
                            }
                            className="w-full rounded-xl border border-amber-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-600 disabled:bg-gray-100"
                          />
                          <p className="mt-1 text-xs text-gray-500">
                            {campo.name === "telefono"
                              ? "Debe contener exactamente 10 dígitos"
                              : `Máximo ${campo.maxLength} caracteres`}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* PERMISOS AL CREAR */}

                <div className="border-t border-emerald-100 pt-5">
                  <div className="mb-4">
                    <h4 className="text-base font-bold text-emerald-950">
                      Configuración de permisos
                    </h4>
                    <p className="mt-1 text-sm text-gray-500">
                      Puedes conservar los permisos del rol o personalizar los accesos de cada módulo.
                    </p>
                  </div>

                  {cargandoCatalogo ? (
                    <p className="rounded-xl bg-white p-5 text-center text-sm text-gray-500">
                      Cargando catálogo de permisos...
                    </p>
                  ) : catalogoPermisos.length === 0 ? (
                    <p className="rounded-xl bg-red-50 p-5 text-sm text-red-700">
                      No hay permisos disponibles. Verifica el acceso al catálogo.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {Object.entries(catalogoAgrupado).map(
                        ([modulo, permisos]) => {
                          const modo = modosCrear[modulo] || "heredar";
                          const rolAdmin = esAdministrador(formulario.rol);

                          return (
                            <div
                              key={modulo}
                              className="overflow-hidden rounded-2xl border border-emerald-100 bg-white"
                            >
                              <div className="flex flex-col gap-3 bg-emerald-950 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                  <h5 className="font-bold capitalize text-white">
                                    {modulo}
                                  </h5>
                                  <p className="mt-1 text-xs text-emerald-100">
                                    {permisos.length} acciones disponibles
                                  </p>
                                </div>

                                <select
                                  value={modo}
                                  disabled={creando}
                                  onChange={(e) =>
                                    cambiarModoCrear(modulo, e.target.value)
                                  }
                                  className="rounded-lg border border-white/20 bg-white px-3 py-2 text-xs font-semibold text-emerald-950 outline-none disabled:bg-gray-100"
                                >
                                  <option value="heredar">
                                    Heredar del rol
                                  </option>
                                  <option value="ninguno">
                                    Ninguno
                                  </option>
                                  <option value="personalizado">
                                    Personalizado
                                  </option>
                                </select>
                              </div>

                              {modo === "heredar" && (
                                <p className="p-4 text-xs text-gray-600">
                                  El usuario conservará los permisos asignados a su rol en este módulo.
                                </p>
                              )}

                              {modo === "ninguno" && (
                                <p className="p-4 text-xs text-gray-600">
                                  Se denegarán las acciones de este módulo, excepto los permisos administrativos esenciales protegidos.
                                </p>
                              )}

                              {modo === "personalizado" && (
                                <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
                                  {permisos.map((permiso) => {
                                    const protegido =
                                      rolAdmin &&
                                      esPermisoProtegido(permiso);

                                    const checked =
                                      protegido ||
                                      (
                                        seleccionCrear[modulo] || []
                                      ).includes(permiso.accion);

                                    return (
                                      <label
                                        key={permiso.id}
                                        className={`flex items-center gap-3 rounded-xl border p-3 text-sm ${
                                          protegido
                                            ? "border-amber-200 bg-amber-50"
                                            : "border-emerald-100 bg-[#F7FAF7]"
                                        }`}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={checked}
                                          disabled={protegido || creando}
                                          onChange={(e) =>
                                            cambiarSeleccionCrear(
                                              modulo,
                                              permiso.accion,
                                              e.target.checked
                                            )
                                          }
                                          className="h-4 w-4 accent-emerald-800"
                                        />
                                        <span className="font-medium capitalize text-emerald-950">
                                          {permiso.accion}
                                        </span>
                                        {protegido && (
                                          <span className="ml-auto text-[10px] font-bold text-amber-800">
                                            Esencial
                                          </span>
                                        )}
                                      </label>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        }
                      )}
                    </div>
                  )}
                </div>

                {/* BOTONES */}

                <div className="flex flex-col-reverse gap-3 border-t border-emerald-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={cerrarFormulario}
                    disabled={creando}
                    className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    disabled={
                      creando ||
                      roles.length === 0 ||
                      cargandoCatalogo ||
                      catalogoPermisos.length === 0 ||
                      !passwordValida ||
                      !confirmacionValida
                    }
                    className="rounded-xl bg-emerald-800 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-950 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {creando
                      ? "Creando y configurando..."
                      : "Registrar usuario"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ====================================== */}
      {/* MODAL DE PERMISOS DE USUARIOS EXISTENTES */}
      {/* ====================================== */}

      {usuarioSeleccionado && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-sm sm:p-6"
          onClick={cerrarPermisos}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-permisos-usuario"
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto max-h-[calc(100vh-2rem)] w-full max-w-5xl overflow-y-auto rounded-3xl border border-emerald-100 bg-white shadow-2xl"
          >
            {/* CABECERA */}

            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-emerald-100 bg-white px-5 py-4 sm:px-7">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                  Administración de accesos
                </span>

                <h3
                  id="titulo-permisos-usuario"
                  className="mt-1 text-xl font-bold text-emerald-950"
                >
                  Permisos del usuario
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {usuarioSeleccionado.nombre || "Usuario"} ·{" "}
                  {usuarioSeleccionado.correo}
                </p>

                <p className="mt-1 text-sm font-semibold text-emerald-800">
                  Rol: {usuarioSeleccionado.rol}
                </p>
              </div>

              <button
                type="button"
                onClick={cerrarPermisos}
                disabled={Boolean(guardandoModulo)}
                aria-label="Cerrar permisos"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 text-lg font-bold text-gray-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            {/* CONTENIDO */}

            <div className="space-y-5 p-5 sm:p-7">
              <div className="rounded-xl bg-[#DCE9DF]/60 p-4">
                <p className="text-sm font-semibold text-emerald-950">
                  Configura los accesos por módulo
                </p>

                <p className="mt-1 text-xs leading-relaxed text-gray-600">
                  Heredar utiliza los permisos del rol. Ninguno deniega las
                  acciones. Personalizado permite elegir exactamente cuáles
                  acciones puede realizar el usuario.
                </p>
              </div>

              {cargandoPermisos ? (
                <div className="flex items-center justify-center py-10">
                  <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-800" />
                </div>
              ) : permisosUsuario.length === 0 ? (
                <p className="rounded-xl bg-gray-50 p-6 text-center text-sm text-gray-500">
                  No hay permisos disponibles para mostrar.
                </p>
              ) : (
                <div className="space-y-5">
                  {Object.entries(permisosAgrupados).map(
                    ([modulo, permisos]) => {
                      const modo = modosUsuario[modulo] || "heredar";

                      const rolAdmin = esAdministrador(
                        usuarioSeleccionado.rol
                      );

                      const guardando = guardandoModulo === modulo;

                      return (
                        <div
                          key={modulo}
                          className="overflow-hidden rounded-2xl border border-emerald-100"
                        >
                          <div className="flex flex-col gap-3 bg-emerald-950 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <h4 className="font-bold capitalize text-white">
                                {modulo}
                              </h4>

                              <p className="mt-1 text-xs text-emerald-100">
                                {permisos.length} acciones disponibles
                              </p>
                            </div>

                            <select
                              value={modo}
                              onChange={(e) =>
                                cambiarModoUsuario(modulo, e.target.value)
                              }
                              disabled={guardando}
                              className="rounded-lg border border-white/20 bg-white px-3 py-2 text-xs font-semibold text-emerald-950 outline-none disabled:opacity-50"
                            >
                              <option value="heredar">
                                Heredar del rol
                              </option>

                              <option value="ninguno">
                                Ninguno
                              </option>

                              <option value="personalizado">
                                Personalizado
                              </option>
                            </select>
                          </div>

                          {modo === "heredar" && (
                            <p className="p-4 text-sm text-gray-600">
                              El usuario utilizará los permisos que tenga
                              asignados su rol en este módulo.
                            </p>
                          )}

                          {modo === "ninguno" && (
                            <p className="p-4 text-sm text-gray-600">
                              Se denegarán todas las acciones de este módulo,
                              excepto los permisos esenciales protegidos del
                              Administrador.
                            </p>
                          )}

                          {modo === "personalizado" && (
                            <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
                              {permisos.map((permiso) => {
                                const protegido =
                                  rolAdmin && esPermisoProtegido(permiso);

                                const checked =
                                  protegido ||
                                  (
                                    seleccionUsuario[modulo] || []
                                  ).includes(permiso.accion);

                                return (
                                  <label
                                    key={permiso.permiso_id}
                                    className={`flex items-center gap-3 rounded-xl border p-3 text-sm ${
                                      protegido
                                        ? "border-amber-200 bg-amber-50"
                                        : "border-emerald-100 bg-[#F7FAF7]"
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      disabled={protegido || guardando}
                                      onChange={(e) =>
                                        cambiarSeleccionUsuario(
                                          modulo,
                                          permiso.accion,
                                          e.target.checked
                                        )
                                      }
                                      className="h-4 w-4 accent-emerald-800"
                                    />

                                    <span className="font-medium capitalize text-emerald-950">
                                      {permiso.accion}
                                    </span>

                                    {protegido && (
                                      <span className="ml-auto text-[10px] font-bold text-amber-800">
                                        Esencial
                                      </span>
                                    )}
                                  </label>
                                );
                              })}
                            </div>
                          )}

                          {/* GUARDAR MÓDULO */}

                          <div className="flex flex-col gap-3 border-t border-emerald-100 bg-[#F7FAF7] p-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs text-gray-500">
                              Los cambios se aplicarán solamente a este módulo.
                            </p>

                            <button
                              type="button"
                              onClick={() => guardarModuloUsuario(modulo)}
                              disabled={
                                guardando || Boolean(guardandoModulo)
                              }
                              className="rounded-xl bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-950 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {guardando
                                ? "Guardando..."
                                : "Guardar permisos"}
                            </button>
                          </div>

                          {/* ESTADO DE LOS PERMISOS */}

                          <div className="divide-y divide-emerald-50">
                            {permisos.map((permiso) => {
                              const protegido =
                                rolAdmin && esPermisoProtegido(permiso);

                              return (
                                <div
                                  key={permiso.permiso_id}
                                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                                >
                                  <div>
                                    <p className="text-sm font-semibold capitalize text-emerald-950">
                                      {permiso.accion}
                                    </p>

                                    <div className="mt-1 flex flex-wrap gap-2">
                                      <span
                                        className={`rounded-full px-2 py-1 text-[10px] font-bold ${
                                          permiso.permitido
                                            ? "bg-emerald-100 text-emerald-800"
                                            : "bg-red-100 text-red-700"
                                        }`}
                                      >
                                        {permiso.permitido
                                          ? "Permitido"
                                          : "Denegado"}
                                      </span>

                                      <span
                                        className={`rounded-full px-2 py-1 text-[10px] font-bold ${
                                          permiso.personalizado
                                            ? "bg-blue-100 text-blue-800"
                                            : "bg-gray-100 text-gray-600"
                                        }`}
                                      >
                                        {permiso.personalizado
                                          ? "Personalizado"
                                          : "Heredado"}
                                      </span>

                                      {protegido && (
                                        <span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-800">
                                          Esencial
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              )}

              {/* BOTÓN INFERIOR */}

              <div className="flex justify-end border-t border-emerald-100 pt-5">
                <button
                  type="button"
                  onClick={cerrarPermisos}
                  disabled={Boolean(guardandoModulo)}
                  className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default UsuariosAdmin;
