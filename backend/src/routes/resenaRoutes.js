const { Router } = require("express");
const { listar, crear, actualizar, eliminar } = require("../controllers/resenaController");
const { verificarToken, autorizarRol } = require("../middlewares/auth");

const router = Router();

// Público: guest, user y admin pueden leer reseñas.
router.get("/", listar);

router.post("/", verificarToken, autorizarRol("user"), crear);
router.put("/:id", verificarToken, autorizarRol("user", "admin"), actualizar);
router.delete("/:id", verificarToken, autorizarRol("user", "admin"), eliminar);

module.exports = router;
