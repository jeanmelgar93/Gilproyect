const { error } = require("../utils/respuesta");

// Middleware centralizado de errores. Se coloca al final de la cadena en server.js.
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  console.error("[error]", err);

  if (err.name === "ValidationError") {
    const mensajes = Object.values(err.errors).map((e) => e.message);
    return error(res, { mensaje: mensajes.join(", "), status: 400 });
  }

  if (err.code === 11000) {
    const campo = Object.keys(err.keyValue || {})[0] || "campo";
    return error(res, { mensaje: `Ya existe un registro con ese ${campo}`, status: 400 });
  }

  if (err.name === "CastError") {
    return error(res, { mensaje: "Identificador inválido", status: 400 });
  }

  return error(res, {
    mensaje: err.mensaje || err.message || "Error interno del servidor",
    status: err.status || 500,
  });
}

function notFound(req, res) {
  return error(res, { mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}`, status: 404 });
}

module.exports = { errorHandler, notFound };
