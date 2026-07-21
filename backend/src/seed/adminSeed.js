const bcrypt = require("bcrypt");
const Usuario = require("../models/Usuario");

const SALT_ROUNDS = 10;

// Crea el administrador por defecto al arrancar el servidor, solo si no existe todavía.
async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || "admin@shopsmart.com").toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || "Admin123*";

  const existente = await Usuario.findOne({ email });
  if (existente) {
    if (existente.rol !== "admin") {
      existente.rol = "admin";
      await existente.save();
      console.log(`[seed] Rol de ${email} corregido a admin`);
    }
    return;
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  await Usuario.create({
    nombre: "Administrador",
    email,
    password: passwordHash,
    rol: "admin",
  });

  console.log(`[seed] Admin por defecto creado → ${email}`);
}

module.exports = seedAdmin;
