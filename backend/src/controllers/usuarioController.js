const bcrypt = require("bcrypt");
const Usuario = require("../models/Usuario");
const { ok, error } = require("../utils/respuesta");

const SALT_ROUNDS = 10;
const ROLES_VALIDOS = ["guest", "user", "admin"];

// GET /api/users?nombre=&email=&rol=  (admin)
async function listar(req, res, next) {
  try {
    const { nombre, email, rol } = req.query;
    const filtro = {};
    if (nombre) filtro.nombre = { $regex: nombre, $options: "i" };
    if (email) filtro.email = { $regex: email, $options: "i" };
    if (rol) filtro.rol = rol;

    const usuarios = await Usuario.find(filtro).sort({ createdAt: -1 });
    return ok(res, { data: usuarios });
  } catch (err) {
    return next(err);
  }
}

// GET /api/users/:id (admin)
async function obtener(req, res, next) {
  try {
    const usuario = await Usuario.findById(req.params.id);
    if (!usuario) return error(res, { mensaje: "Usuario no encontrado", status: 404 });
    return ok(res, { data: usuario });
  } catch (err) {
    return next(err);
  }
}

// POST /api/users (admin) — crea usuario y permite asignar rol
async function crear(req, res, next) {
  try {
    const { nombre, email, password, rol } = req.body;

    if (!nombre || !email || !password) {
      return error(res, { mensaje: "nombre, email y password son obligatorios", status: 400 });
    }
    if (rol && !ROLES_VALIDOS.includes(rol)) {
      return error(res, { mensaje: `rol inválido, use: ${ROLES_VALIDOS.join(", ")}`, status: 400 });
    }

    const existente = await Usuario.findOne({ email: email.toLowerCase().trim() });
    if (existente) {
      return error(res, { mensaje: "Ya existe un usuario con ese email", status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const usuario = await Usuario.create({ nombre, email, password: passwordHash, rol: rol || "user" });

    return ok(res, { status: 201, mensaje: "Usuario creado correctamente", data: usuario });
  } catch (err) {
    return next(err);
  }
}

// PUT /api/users/:id (admin)
async function actualizar(req, res, next) {
  try {
    const { nombre, email, password, rol, activo } = req.body;

    if (rol && !ROLES_VALIDOS.includes(rol)) {
      return error(res, { mensaje: `rol inválido, use: ${ROLES_VALIDOS.join(", ")}`, status: 400 });
    }

    const cambios = {};
    if (nombre !== undefined) cambios.nombre = nombre;
    if (email !== undefined) cambios.email = email;
    if (rol !== undefined) cambios.rol = rol;
    if (activo !== undefined) cambios.activo = activo;
    if (password) {
      if (password.length < 6) {
        return error(res, { mensaje: "La contraseña debe tener al menos 6 caracteres", status: 400 });
      }
      cambios.password = await bcrypt.hash(password, SALT_ROUNDS);
    }

    const usuario = await Usuario.findByIdAndUpdate(req.params.id, cambios, {
      new: true,
      runValidators: true,
    });
    if (!usuario) return error(res, { mensaje: "Usuario no encontrado", status: 404 });

    return ok(res, { mensaje: "Usuario actualizado correctamente", data: usuario });
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/users/:id (admin)
async function eliminar(req, res, next) {
  try {
    if (req.usuario.id === req.params.id) {
      return error(res, { mensaje: "No puedes eliminar tu propia cuenta de administrador", status: 400 });
    }
    const usuario = await Usuario.findByIdAndDelete(req.params.id);
    if (!usuario) return error(res, { mensaje: "Usuario no encontrado", status: 404 });
    return ok(res, { mensaje: "Usuario eliminado correctamente", data: usuario });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
