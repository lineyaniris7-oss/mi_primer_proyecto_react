// Correo: algo@algo.algo
export const validarCorreo = (valor) => {
  if (!valor.trim()) return "El correo es obligatorio.";
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!regex.test(valor)) return "Escribe un correo válido (ej: nombre@correo.com).";
  return "";
};

// Nombre y apellido: solo letras, tildes y espacios
export const validarNombre = (valor, campo = "El nombre") => {
  if (!valor.trim()) return `${campo} es obligatorio.`;
  if (valor.trim().length < 2) return `${campo} es muy corto.`;
  if (valor.length > 40) return `${campo} es muy largo (máximo 40).`;
  if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/.test(valor))
    return `${campo} solo puede tener letras.`;
  return "";
};

// Documento: solo números, entre 6 y 12 dígitos
export const validarDocumento = (valor) => {
  if (!valor.trim()) return "El número de documento es obligatorio.";
  if (!/^\d+$/.test(valor)) return "Solo se permiten números.";
  if (valor.length < 6 || valor.length > 12)
    return "El documento debe tener entre 6 y 12 dígitos.";
  return "";
};

// Teléfono colombiano: 10 dígitos, empieza por 3
export const validarTelefono = (valor) => {
  if (!valor.trim()) return "El teléfono es obligatorio.";
  if (!/^\d+$/.test(valor)) return "Solo se permiten números.";
  if (!/^3\d{9}$/.test(valor))
    return "Debe tener 10 dígitos y empezar por 3.";
  return "";
};

export const validarDireccion = (valor) => {
  if (!valor.trim()) return "La dirección es obligatoria.";
  if (valor.trim().length < 5) return "La dirección es muy corta.";
  if (valor.length > 80) return "La dirección es muy larga (máximo 80).";
  return "";
};

// Reglas de contraseña del PDF, una por una (para mostrar ✓ / ✗)
export const reglasPassword = (password, nombre = "", apellido = "") => {
  const min = (t) => t.trim().toLowerCase();
  const contiene = (texto, parte) =>
    min(parte).length >= 3 && texto.toLowerCase().includes(min(parte));

  return [
    { texto: "Mínimo 10 caracteres", cumple: password.length >= 10 },
    { texto: "Una letra mayúscula", cumple: /[A-ZÁÉÍÓÚÑ]/.test(password) },
    { texto: "Una letra minúscula", cumple: /[a-záéíóúñ]/.test(password) },
    { texto: "Un número", cumple: /\d/.test(password) },
    { texto: "Un carácter especial", cumple: /[^A-Za-z0-9ÁÉÍÓÚáéíóúÑñ\s]/.test(password) },
    {
      texto: "No incluye tu nombre ni apellido",
      cumple:
        password.length > 0 &&
        !contiene(password, nombre) &&
        !contiene(password, apellido),
    },
  ];
};

export const validarPassword = (password, nombre = "", apellido = "") => {
  if (!password) return "La contraseña es obligatoria.";
  const falta = reglasPassword(password, nombre, apellido).find((r) => !r.cumple);
  return falta ? `Falta: ${falta.texto.toLowerCase()}.` : "";
};

export const validarConfirmacion = (password, confirmacion) => {
  if (!confirmacion) return "Confirma tu contraseña.";
  if (password !== confirmacion) return "Las contraseñas no coinciden.";
  return "";
};
// Filtros: quitan los caracteres no permitidos mientras se escribe
export const soloDigitos = (valor) => valor.replace(/\D/g, "");

export const soloLetras = (valor) =>
  valor.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]/g, "");