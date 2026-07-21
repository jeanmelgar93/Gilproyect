// Formato de respuesta consistente en toda la API: { ok, mensaje, data }
function ok(res, { mensaje = "OK", data = null, status = 200 } = {}) {
  return res.status(status).json({ ok: true, mensaje, data });
}

function error(res, { mensaje = "Error inesperado", status = 500, data = null } = {}) {
  return res.status(status).json({ ok: false, mensaje, data });
}

module.exports = { ok, error };
