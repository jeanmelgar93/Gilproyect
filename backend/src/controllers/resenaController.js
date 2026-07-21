const Resena = require("../models/Resena");
const Pedido = require("../models/Pedido");
const { ok, error } = require("../utils/respuesta");

// Estados de pedido que cuentan como "producto adquirido" para poder reseñar.
const ESTADOS_QUE_CUENTAN_COMO_COMPRA = ["Pagado", "Enviado", "Entregado"];

// GET /api/reviews?producto=  (público)
async function listar(req, res, next) {
  try {
    const filtro = {};
    if (req.query.producto) filtro.producto = req.query.producto;

    const resenas = await Resena.find(filtro)
      .populate("usuario", "nombre")
      .populate("producto", "nombre")
      .sort({ createdAt: -1 });
    return ok(res, { data: resenas });
  } catch (err) {
    return next(err);
  }
}

// POST /api/reviews { productoId, comentario, calificacion } (user)
// Solo permite reseñar productos que el usuario haya adquirido (pedido pagado/enviado/entregado).
async function crear(req, res, next) {
  try {
    const { productoId, comentario, calificacion } = req.body;

    if (!productoId || !comentario) {
      return error(res, { mensaje: "productoId y comentario son obligatorios", status: 400 });
    }

    const yaReseno = await Resena.findOne({ producto: productoId, usuario: req.usuario.id });
    if (yaReseno) {
      return error(res, { mensaje: "Ya registraste una reseña para este producto", status: 400 });
    }

    const compraValida = await Pedido.exists({
      usuario: req.usuario.id,
      estado: { $in: ESTADOS_QUE_CUENTAN_COMO_COMPRA },
      "productos.producto": productoId,
    });

    if (!compraValida) {
      return error(res, {
        mensaje: "Solo puedes reseñar productos que hayas adquirido",
        status: 403,
      });
    }

    const resena = await Resena.create({
      producto: productoId,
      usuario: req.usuario.id,
      comentario,
      calificacion,
    });

    return ok(res, { status: 201, mensaje: "Reseña registrada correctamente", data: resena });
  } catch (err) {
    return next(err);
  }
}

// PUT /api/reviews/:id { comentario, calificacion } (dueño o admin)
async function actualizar(req, res, next) {
  try {
    const resena = await Resena.findById(req.params.id);
    if (!resena) return error(res, { mensaje: "Reseña no encontrada", status: 404 });

    if (req.usuario.rol !== "admin" && resena.usuario.toString() !== req.usuario.id) {
      return error(res, { mensaje: "Acceso denegado", status: 403 });
    }

    const { comentario, calificacion } = req.body;
    if (comentario !== undefined) resena.comentario = comentario;
    if (calificacion !== undefined) resena.calificacion = calificacion;

    await resena.save();
    return ok(res, { mensaje: "Reseña actualizada correctamente", data: resena });
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/reviews/:id (dueño o admin)
async function eliminar(req, res, next) {
  try {
    const resena = await Resena.findById(req.params.id);
    if (!resena) return error(res, { mensaje: "Reseña no encontrada", status: 404 });

    if (req.usuario.rol !== "admin" && resena.usuario.toString() !== req.usuario.id) {
      return error(res, { mensaje: "Acceso denegado", status: 403 });
    }

    await resena.deleteOne();
    return ok(res, { mensaje: "Reseña eliminada correctamente", data: resena });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listar, crear, actualizar, eliminar };
