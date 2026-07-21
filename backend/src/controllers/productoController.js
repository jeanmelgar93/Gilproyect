const Producto = require("../models/Producto");
const { ok, error } = require("../utils/respuesta");

// GET /api/products?nombre=&categoria=&activo=  (público — catálogo)
async function listar(req, res, next) {
  try {
    const { nombre, categoria, activo } = req.query;
    const filtro = {};
    if (nombre) filtro.nombre = { $regex: nombre, $options: "i" };
    if (categoria) filtro.categoria = categoria;
    if (activo !== undefined) filtro.activo = activo === "true";

    const productos = await Producto.find(filtro).populate("categoria", "nombre").sort({ createdAt: -1 });
    return ok(res, { data: productos });
  } catch (err) {
    return next(err);
  }
}

// GET /api/products/:id (público)
async function obtener(req, res, next) {
  try {
    const producto = await Producto.findById(req.params.id).populate("categoria", "nombre");
    if (!producto) return error(res, { mensaje: "Producto no encontrado", status: 404 });
    return ok(res, { data: producto });
  } catch (err) {
    return next(err);
  }
}

// POST /api/products (admin)
async function crear(req, res, next) {
  try {
    const { nombre, descripcion, precio, stock, categoria, imagen } = req.body;

    if (!nombre || precio === undefined || stock === undefined || !categoria) {
      return error(res, { mensaje: "nombre, precio, stock y categoria son obligatorios", status: 400 });
    }
    if (Number(precio) <= 0) return error(res, { mensaje: "El precio debe ser mayor a 0", status: 400 });
    if (Number(stock) < 0) return error(res, { mensaje: "El stock no puede ser negativo", status: 400 });

    const producto = await Producto.create({ nombre, descripcion, precio, stock, categoria, imagen });
    const populado = await producto.populate("categoria", "nombre");

    return ok(res, { status: 201, mensaje: "Producto creado correctamente", data: populado });
  } catch (err) {
    return next(err);
  }
}

// PUT /api/products/:id (admin)
async function actualizar(req, res, next) {
  try {
    const { nombre, descripcion, precio, stock, categoria, imagen, activo } = req.body;

    if (precio !== undefined && Number(precio) <= 0) {
      return error(res, { mensaje: "El precio debe ser mayor a 0", status: 400 });
    }
    if (stock !== undefined && Number(stock) < 0) {
      return error(res, { mensaje: "El stock no puede ser negativo", status: 400 });
    }

    const cambios = {};
    if (nombre !== undefined) cambios.nombre = nombre;
    if (descripcion !== undefined) cambios.descripcion = descripcion;
    if (precio !== undefined) cambios.precio = precio;
    if (stock !== undefined) cambios.stock = stock;
    if (categoria !== undefined) cambios.categoria = categoria;
    if (imagen !== undefined) cambios.imagen = imagen;
    if (activo !== undefined) cambios.activo = activo;

    const producto = await Producto.findByIdAndUpdate(req.params.id, cambios, {
      new: true,
      runValidators: true,
    }).populate("categoria", "nombre");
    if (!producto) return error(res, { mensaje: "Producto no encontrado", status: 404 });

    return ok(res, { mensaje: "Producto actualizado correctamente", data: producto });
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/products/:id (admin)
async function eliminar(req, res, next) {
  try {
    const producto = await Producto.findByIdAndDelete(req.params.id);
    if (!producto) return error(res, { mensaje: "Producto no encontrado", status: 404 });
    return ok(res, { mensaje: "Producto eliminado correctamente", data: producto });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
