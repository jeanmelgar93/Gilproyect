const jwt = require("jsonwebtoken");
const { error } = require("../utils/respuesta");

// Verifica el header "Authorization: Bearer TOKEN", valida el JWT
// y adjunta { id, rol } a req.usuario.
function verificarToken(req, res, next) {
  const header = req.headers.authorization || "";
  const [tipo, token] = header.split(" ");

  if (tipo !== "Bearer" || !token) {
    return error(res, { mensaje: "No autorizado: token no proporcionado", status: 401 });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = { id: payload.id, rol: payload.rol };
    return next();
  } catch (err) {
    const mensaje =
      err.name === "TokenExpiredError"
        ? "No autorizado: el token ha expirado"
        : "No autorizado: token inválido";
    return error(res, { mensaje, status: 401 });
  }
}

// Autoriza solo si req.usuario.rol está dentro de los roles permitidos.
// Debe usarse siempre después de verificarToken.
function autorizarRol(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.usuario) {
      return error(res, { mensaje: "No autorizado", status: 401 });
    }
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return error(res, { mensaje: "Acceso denegado: rol insuficiente", status: 403 });
    }
    return next();
  };
}

module.exports = { verificarToken, autorizarRol };
