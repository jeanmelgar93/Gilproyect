const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Usuario = require("../models/Usuario");
const { ok, error } = require("../utils/respuesta");

const SALT_ROUNDS = 10;

function firmarToken(usuario) {
  return jwt.sign({ id: usuario._id, rol: usuario.rol }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "8h",
  });
}

// POST /api/auth/register (público)
// El rol SIEMPRE se fuerza a "user": el registro público no puede autoasignarse admin.
// Para crear usuarios con otro rol se usa POST /api/users (solo admin).
async function register(req, res, next) {
  try {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
      return error(res, { mensaje: "nombre, email y password son obligatorios", status: 400 });
    }
    if (password.length < 6) {
      return error(res, { mensaje: "La contraseña debe tener al menos 6 caracteres", status: 400 });
    }

    const existente = await Usuario.findOne({ email: email.toLowerCase().trim() });
    if (existente) {
      return error(res, { mensaje: "Ya existe un usuario con ese email", status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const usuario = await Usuario.create({
      nombre,
      email,
      password: passwordHash,
      rol: "user",
    });

    const token = firmarToken(usuario);
    return ok(res, {
      status: 201,
      mensaje: "Usuario registrado correctamente",
      data: {
        token,
        usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
      },
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/auth/login (público)
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return error(res, { mensaje: "email y password son obligatorios", status: 400 });
    }

    const usuario = await Usuario.findOne({ email: email.toLowerCase().trim() }).select("+password");
    if (!usuario || !usuario.activo) {
      return error(res, { mensaje: "Credenciales inválidas", status: 401 });
    }

    const coincide = await bcrypt.compare(password, usuario.password);
    if (!coincide) {
      return error(res, { mensaje: "Credenciales inválidas", status: 401 });
    }

    const token = firmarToken(usuario);
    return ok(res, {
      mensaje: "Login exitoso",
      data: {
        token,
        usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
      },
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/auth/me (requiere token) — útil para que el frontend restaure la sesión
async function me(req, res, next) {
  try {
    const usuario = await Usuario.findById(req.usuario.id);
    if (!usuario) {
      return error(res, { mensaje: "Usuario no encontrado", status: 404 });
    }
    return ok(res, { data: usuario });
  } catch (err) {
    return next(err);
  }
}

module.exports = { register, login, me };
