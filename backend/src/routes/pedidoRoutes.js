const { Router } = require("express");
const { listar, obtener, crear, actualizar, eliminar } = require("../controllers/pedidoController");
const { verificarToken, autorizarRol } = require("../middlewares/auth");

const router = Router();

router.use(verificarToken);

router.get("/", autorizarRol("user", "admin"), listar);
router.get("/:id", autorizarRol("user", "admin"), obtener);
router.post("/", autorizarRol("user"), crear);
router.put("/:id", autorizarRol("admin"), actualizar);
router.delete("/:id", autorizarRol("admin"), eliminar);

module.exports = router;
