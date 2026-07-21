const { Router } = require("express");
const { listar, obtener, crear, actualizar, eliminar } = require("../controllers/categoriaController");
const { verificarToken, autorizarRol } = require("../middlewares/auth");

const router = Router();

// Catálogo público: guest, user y admin pueden consultar sin token.
router.get("/", listar);
router.get("/:id", obtener);

router.post("/", verificarToken, autorizarRol("admin"), crear);
router.put("/:id", verificarToken, autorizarRol("admin"), actualizar);
router.delete("/:id", verificarToken, autorizarRol("admin"), eliminar);

module.exports = router;
