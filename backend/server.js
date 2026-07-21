require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./src/config/db");
const seedAdmin = require("./src/seed/adminSeed");
const { errorHandler, notFound } = require("./src/middlewares/errorHandler");

const authRoutes = require("./src/routes/authRoutes");
const usuarioRoutes = require("./src/routes/usuarioRoutes");
const categoriaRoutes = require("./src/routes/categoriaRoutes");
const productoRoutes = require("./src/routes/productoRoutes");
const carritoRoutes = require("./src/routes/carritoRoutes");
const pedidoRoutes = require("./src/routes/pedidoRoutes");
const pagoRoutes = require("./src/routes/pagoRoutes");
const resenaRoutes = require("./src/routes/resenaRoutes");

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ ok: true, mensaje: "ShopSmart API en línea" }));

app.use("/api/auth", authRoutes);
app.use("/api/users", usuarioRoutes);
app.use("/api/categories", categoriaRoutes);
app.use("/api/products", productoRoutes);
app.use("/api/cart", carritoRoutes);
app.use("/api/orders", pedidoRoutes);
app.use("/api/payments", pagoRoutes);
app.use("/api/reviews", resenaRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

async function start() {
  await connectDB();
  await seedAdmin();
  app.listen(PORT, () => {
    console.log(`[server] ShopSmart API escuchando en http://localhost:${PORT}/api`);
  });
}

start();

module.exports = app;
