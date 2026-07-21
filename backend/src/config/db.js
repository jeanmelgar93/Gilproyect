const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error("[db] Falta la variable de entorno MONGODB_URI");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log(`[db] Conectado a MongoDB → ${mongoose.connection.name}`);
  } catch (error) {
    console.error("[db] Error al conectar a MongoDB:", error.message);
    process.exit(1);
  }
}

module.exports = connectDB;
