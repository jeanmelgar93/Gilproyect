const { Router } = require("express");
const { obtener, agregar, actualizar, quitar, vaciar } = require("../controllers/carritoController");
const { verificarToken, autorizarRol } = require("../middlewares/auth");

const router = Router();

router.use(verificarToken, autorizarRol("user"));

router.get("/", obtener);
router.post("/", agregar);
router.put("/:productoId", actualizar);
router.delete("/:productoId", quitar);
router.delete("/", vaciar);

module.exports = router;
