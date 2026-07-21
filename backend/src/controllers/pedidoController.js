const Pedido = require("../models/Pedido");
const Producto = require("../models/Producto");
const Carrito = require("../models/Carrito");
const { ok, error } = require("../utils/respuesta");

// GET /api/orders (user: propios / admin: todos)
async function listar(req, res, next) {
  try {
    const filtro = req.usuario.rol === "admin" ? {} : { usuario: req.usuario.id };
    if (req.query.estado) filtro.estado = req.query.estado;

    const pedidos = await Pedido.find(filtro)
      .populate("usuario", "nombre email")
      .sort({ createdAt: -1 });
    return ok(res, { data: pedidos });
  } catch (err) {
    return next(err);
  }
}

// GET /api/orders/:id (dueño o admin)
async function obtener(req, res, next) {
  try {
    const pedido = await Pedido.findById(req.params.id).populate("usuario", "nombre email");
    if (!pedido) return error(res, { mensaje: "Pedido no encontrado", status: 404 });

    if (req.usuario.rol !== "admin" && pedido.usuario._id.toString() !== req.usuario.id) {
      return error(res, { mensaje: "Acceso denegado", status: 403 });
    }
    return ok(res, { data: pedido });
  } catch (err) {
    return next(err);
  }
}

// POST /api/orders (user) — Checkout: confirma el carrito propio y genera el pedido.
// Reglas de negocio (Fase 4):
//   1. El total SIEMPRE se calcula en el backend con el precio actual del producto.
//   2. Se valida stock disponible antes de confirmar.
//   3. El stock se descuenta atómicamente producto por producto.
//   4. Si un producto falla a mitad de camino, se revierte el stock ya descontado (sin pedidos huérfanos).
//   5. El carrito se vacía únicamente si el pedido se creó con éxito.
async function crear(req, res, next) {
  const decrementosAplicados = []; // { productoId, cantidad } — para poder revertir ante un fallo

  try {
    const carrito = await Carrito.findOne({ usuario: req.usuario.id }).populate("productos.producto");
    if (!carrito || carrito.productos.length === 0) {
      return error(res, { mensaje: "El carrito está vacío", status: 400 });
    }

    const itemsPedido = [];
    let total = 0;

    for (const item of carrito.productos) {
      const producto = item.producto;

      if (!producto || !producto.activo) {
        await revertirStock(decrementosAplicados);
        return error(res, { mensaje: "Uno de los productos del carrito ya no está disponible", status: 400 });
      }

      // Descuento atómico: solo resta si hay stock suficiente en ese instante.
      const actualizado = await Producto.findOneAndUpdate(
        { _id: producto._id, stock: { $gte: item.cantidad } },
        { $inc: { stock: -item.cantidad } },
        { new: true }
      );

      if (!actualizado) {
        await revertirStock(decrementosAplicados);
        return error(res, {
          mensaje: `Stock insuficiente para "${producto.nombre}" (disponible: ${producto.stock})`,
          status: 400,
        });
      }

      decrementosAplicados.push({ productoId: producto._id, cantidad: item.cantidad });
      itemsPedido.push({
        producto: producto._id,
        nombre: producto.nombre,
        cantidad: item.cantidad,
        precio: producto.precio,
      });
      total += producto.precio * item.cantidad;
    }

    let pedido;
    try {
      pedido = await Pedido.create({
        usuario: req.usuario.id,
        productos: itemsPedido,
        total,
        estado: "Pendiente",
      });
    } catch (errCreate) {
      await revertirStock(decrementosAplicados);
      throw errCreate;
    }

    carrito.productos = [];
    await carrito.save();

    return ok(res, { status: 201, mensaje: "Pedido generado correctamente", data: pedido });
  } catch (err) {
    return next(err);
  }
}

async function revertirStock(decrementos) {
  await Promise.all(
    decrementos.map(({ productoId, cantidad }) =>
      Producto.updateOne({ _id: productoId }, { $inc: { stock: cantidad } })
    )
  );
}

// PUT /api/orders/:id { estado } (admin)
async function actualizar(req, res, next) {
  try {
    const { estado } = req.body;
    if (!estado || !Pedido.ESTADOS.includes(estado)) {
      return error(res, { mensaje: `estado inválido, use: ${Pedido.ESTADOS.join(", ")}`, status: 400 });
    }

    const pedido = await Pedido.findByIdAndUpdate(req.params.id, { estado }, { new: true, runValidators: true });
    if (!pedido) return error(res, { mensaje: "Pedido no encontrado", status: 404 });

    return ok(res, { mensaje: "Pedido actualizado correctamente", data: pedido });
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/orders/:id (admin)
async function eliminar(req, res, next) {
  try {
    const pedido = await Pedido.findByIdAndDelete(req.params.id);
    if (!pedido) return error(res, { mensaje: "Pedido no encontrado", status: 404 });
    return ok(res, { mensaje: "Pedido eliminado correctamente", data: pedido });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
