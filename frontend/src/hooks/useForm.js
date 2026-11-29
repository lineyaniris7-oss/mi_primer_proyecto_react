import { useState } from "react";

export const useForm = (valoresIniciales, validar, filtros = {}) => {
  const [valores, setValores] = useState(valoresIniciales);
  const [tocados, setTocados] = useState({});

  // Los errores se calculan en cada cambio: esto es la validación en tiempo real
  const errores = validar(valores);
  const esValido = Object.values(errores).every((e) => !e);

  const manejarCambio = (e) => {
    const { name, value, type, checked } = e.target;
    const filtro = filtros[name];
    const nuevoValor =
      type === "checkbox" ? checked : filtro ? filtro(value) : value;

    setValores((previo) => ({ ...previo, [name]: nuevoValor }));
    setTocados((previo) => ({ ...previo, [name]: true }));
  };

  const manejarBlur = (e) => {
    const { name } = e.target;
    setTocados((previo) => ({ ...previo, [name]: true }));
  };

  const tocarTodos = () => {
    const todos = {};
    Object.keys(valoresIniciales).forEach((campo) => {
      todos[campo] = true;
    });
    setTocados(todos);
  };

  return {
    valores,
    errores,
    tocados,
    esValido,
    manejarCambio,
    manejarBlur,
    tocarTodos,
  };
};