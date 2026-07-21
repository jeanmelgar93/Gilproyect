const Categoria = require("../models/Categoria");
const Producto = require("../models/Producto");
const { ok, error } = require("../utils/respuesta");

// GET /api/categories?nombre=  (público)
async function listar(req, res, next) {
  try {
    const { nombre } = req.query;
    const filtro = {};
    if (nombre) filtro.nombre = { $regex: nombre, $options: "i" };

    const categorias = await Categoria.find(filtro).sort({ nombre: 1 });
    return ok(res, { data: categorias });
  } catch (err) {
    return next(err);
  }
}

// GET /api/categories/:id (público)
async function obtener(req, res, next) {
  try {
    const categoria = await Categoria.findById(req.params.id);
    if (!categoria) return error(res, { mensaje: "Categoría no encontrada", status: 404 });
    return ok(res, { data: categoria });
  } catch (err) {
    return next(err);
  }
}

// POST /api/categories (admin)
async function crear(req, res, next) {
  try {
    const { nombre, descripcion } = req.body;
    if (!nombre) return error(res, { mensaje: "El nombre es obligatorio", status: 400 });

    const existente = await Categoria.findOne({ nombre: { $regex: `^${nombre}$`, $options: "i" } });
    if (existente) return error(res, { mensaje: "Ya existe una categoría con ese nombre", status: 400 });

    const categoria = await Categoria.create({ nombre, descripcion });
    return ok(res, { status: 201, mensaje: "Categoría creada correctamente", data: categoria });
  } catch (err) {
    return next(err);
  }
}

// PUT /api/categories/:id (admin)
async function actualizar(req, res, next) {
  try {
    const { nombre, descripcion } = req.body;
    const cambios = {};
    if (nombre !== undefined) cambios.nombre = nombre;
    if (descripcion !== undefined) cambios.descripcion = descripcion;

    const categoria = await Categoria.findByIdAndUpdate(req.params.id, cambios, {
      new: true,
      runValidators: true,
    });
    if (!categoria) return error(res, { mensaje: "Categoría no encontrada", status: 404 });
    return ok(res, { mensaje: "Categoría actualizada correctamente", data: categoria });
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/categories/:id (admin)
async function eliminar(req, res, next) {
  try {
    const enUso = await Producto.exists({ categoria: req.params.id });
    if (enUso) {
      return error(res, {
        mensaje: "No se puede eliminar: existen productos asociados a esta categoría",
        status: 400,
      });
    }

    const categoria = await Categoria.findByIdAndDelete(req.params.id);
    if (!categoria) return error(res, { mensaje: "Categoría no encontrada", status: 404 });
    return ok(res, { mensaje: "Categoría eliminada correctamente", data: categoria });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
