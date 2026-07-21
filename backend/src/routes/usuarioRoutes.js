const { Router } = require("express");
const { listar, obtener, crear, actualizar, eliminar } = require("../controllers/usuarioController");
const { verificarToken, autorizarRol } = require("../middlewares/auth");

const router = Router();

router.use(verificarToken, autorizarRol("admin"));

router.get("/", listar);
router.get("/:id", obtener);
router.post("/", crear);
router.put("/:id", actualizar);
router.delete("/:id", eliminar);

module.exports = router;
