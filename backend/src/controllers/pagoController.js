const Pago = require("../models/Pago");
const Pedido = require("../models/Pedido");
const { ok, error } = require("../utils/respuesta");

// GET /api/payments (user: propios / admin: todos)
async function listar(req, res, next) {
  try {
    let filtro = {};
    if (req.usuario.rol !== "admin") {
      const pedidosPropios = await Pedido.find({ usuario: req.usuario.id }).select("_id");
      filtro = { pedido: { $in: pedidosPropios.map((p) => p._id) } };
    }

    const pagos = await Pago.find(filtro).populate("pedido", "total estado usuario").sort({ createdAt: -1 });
    return ok(res, { data: pagos });
  } catch (err) {
    return next(err);
  }
}

// GET /api/payments/:id (dueño o admin)
async function obtener(req, res, next) {
  try {
    const pago = await Pago.findById(req.params.id).populate("pedido");
    if (!pago) return error(res, { mensaje: "Pago no encontrado", status: 404 });

    if (req.usuario.rol !== "admin" && pago.pedido.usuario.toString() !== req.usuario.id) {
      return error(res, { mensaje: "Acceso denegado", status: 403 });
    }
    return ok(res, { data: pago });
  } catch (err) {
    return next(err);
  }
}

// POST /api/payments { pedidoId, metodo } (user)
// Registra el pago (método simulado); al completarse marca el pedido como "Pagado".
async function crear(req, res, next) {
  try {
    const { pedidoId, metodo } = req.body;

    if (!pedidoId || !metodo) {
      return error(res, { mensaje: "pedidoId y metodo son obligatorios", status: 400 });
    }
    if (!Pago.METODOS.includes(metodo)) {
      return error(res, { mensaje: `metodo inválido, use: ${Pago.METODOS.join(", ")}`, status: 400 });
    }

    const pedido = await Pedido.findById(pedidoId);
    if (!pedido) return error(res, { mensaje: "Pedido no encontrado", status: 404 });
    if (pedido.usuario.toString() !== req.usuario.id) {
      return error(res, { mensaje: "Acceso denegado: el pedido no te pertenece", status: 403 });
    }
    if (pedido.estado !== "Pendiente") {
      return error(res, { mensaje: `El pedido ya se encuentra en estado "${pedido.estado}"`, status: 400 });
    }

    // Pasarela de pago simulada: se registra siempre como completado.
    const pago = await Pago.create({
      pedido: pedido._id,
      metodo,
      monto: pedido.total,
      estado: "Completado",
    });

    pedido.estado = "Pagado";
    await pedido.save();

    return ok(res, {
      status: 201,
      mensaje: "Pago registrado correctamente, pedido marcado como Pagado",
      data: { pago, pedido },
    });
  } catch (err) {
    return next(err);
  }
}

// PUT /api/payments/:id { estado } (admin)
async function actualizar(req, res, next) {
  try {
    const { estado } = req.body;
    if (!estado || !Pago.ESTADOS.includes(estado)) {
      return error(res, { mensaje: `estado inválido, use: ${Pago.ESTADOS.join(", ")}`, status: 400 });
    }

    const pago = await Pago.findByIdAndUpdate(req.params.id, { estado }, { new: true, runValidators: true });
    if (!pago) return error(res, { mensaje: "Pago no encontrado", status: 404 });

    const pedido = await Pedido.findById(pago.pedido);
    if (pedido) {
      if (estado === "Completado") pedido.estado = "Pagado";
      if (estado === "Rechazado" && pedido.estado === "Pagado") pedido.estado = "Pendiente";
      await pedido.save();
    }

    return ok(res, { mensaje: "Pago actualizado correctamente", data: pago });
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/payments/:id (admin)
async function eliminar(req, res, next) {
  try {
    const pago = await Pago.findByIdAndDelete(req.params.id);
    if (!pago) return error(res, { mensaje: "Pago no encontrado", status: 404 });
    return ok(res, { mensaje: "Pago eliminado correctamente", data: pago });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
