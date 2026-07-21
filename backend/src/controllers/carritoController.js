const Carrito = require("../models/Carrito");
const Producto = require("../models/Producto");
const { ok, error } = require("../utils/respuesta");

async function obtenerOCrearCarrito(usuarioId) {
  let carrito = await Carrito.findOne({ usuario: usuarioId });
  if (!carrito) {
    carrito = await Carrito.create({ usuario: usuarioId, productos: [] });
  }
  return carrito;
}

// GET /api/cart (user) — carrito propio
async function obtener(req, res, next) {
  try {
    const carrito = await obtenerOCrearCarrito(req.usuario.id);
    await carrito.populate("productos.producto", "nombre precio stock imagen activo");
    return ok(res, { data: carrito });
  } catch (err) {
    return next(err);
  }
}

// POST /api/cart { productoId, cantidad } (user) — agrega o incrementa producto
async function agregar(req, res, next) {
  try {
    const { productoId, cantidad } = req.body;
    const cant = Number(cantidad) || 1;

    if (!productoId) return error(res, { mensaje: "productoId es obligatorio", status: 400 });
    if (cant < 1) return error(res, { mensaje: "La cantidad debe ser al menos 1", status: 400 });

    const producto = await Producto.findById(productoId);
    if (!producto || !producto.activo) {
      return error(res, { mensaje: "Producto no encontrado", status: 404 });
    }
    if (producto.stock < cant) {
      return error(res, { mensaje: `Stock insuficiente para "${producto.nombre}"`, status: 400 });
    }

    const carrito = await obtenerOCrearCarrito(req.usuario.id);
    const item = carrito.productos.find((p) => p.producto.toString() === productoId);
    if (item) {
      item.cantidad += cant;
    } else {
      carrito.productos.push({ producto: productoId, cantidad: cant });
    }

    await carrito.save();
    await carrito.populate("productos.producto", "nombre precio stock imagen activo");
    return ok(res, { status: 201, mensaje: "Producto agregado al carrito", data: carrito });
  } catch (err) {
    return next(err);
  }
}

// PUT /api/cart/:productoId { cantidad } (user) — actualiza cantidad de un producto del carrito
async function actualizar(req, res, next) {
  try {
    const { cantidad } = req.body;
    const cant = Number(cantidad);

    if (!cant || cant < 1) {
      return error(res, { mensaje: "La cantidad debe ser al menos 1 (usa DELETE para quitar)", status: 400 });
    }

    const carrito = await obtenerOCrearCarrito(req.usuario.id);
    const item = carrito.productos.find((p) => p.producto.toString() === req.params.productoId);
    if (!item) return error(res, { mensaje: "El producto no está en el carrito", status: 404 });

    const producto = await Producto.findById(req.params.productoId);
    if (!producto) return error(res, { mensaje: "Producto no encontrado", status: 404 });
    if (producto.stock < cant) {
      return error(res, { mensaje: `Stock insuficiente para "${producto.nombre}"`, status: 400 });
    }

    item.cantidad = cant;
    await carrito.save();
    await carrito.populate("productos.producto", "nombre precio stock imagen activo");
    return ok(res, { mensaje: "Carrito actualizado", data: carrito });
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/cart/:productoId (user) — quita un producto puntual
async function quitar(req, res, next) {
  try {
    const carrito = await obtenerOCrearCarrito(req.usuario.id);
    const cantidadPrevia = carrito.productos.length;
    carrito.productos = carrito.productos.filter((p) => p.producto.toString() !== req.params.productoId);

    if (carrito.productos.length === cantidadPrevia) {
      return error(res, { mensaje: "El producto no está en el carrito", status: 404 });
    }

    await carrito.save();
    await carrito.populate("productos.producto", "nombre precio stock imagen activo");
    return ok(res, { mensaje: "Producto quitado del carrito", data: carrito });
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/cart (user) — vacía el carrito completo
async function vaciar(req, res, next) {
  try {
    const carrito = await obtenerOCrearCarrito(req.usuario.id);
    carrito.productos = [];
    await carrito.save();
    return ok(res, { mensaje: "Carrito vaciado", data: carrito });
  } catch (err) {
    return next(err);
  }
}

module.exports = { obtener, agregar, actualizar, quitar, vaciar };
