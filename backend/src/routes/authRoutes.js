const { Router } = require("express");
const { register, login, me } = require("../controllers/authController");
const { verificarToken } = require("../middlewares/auth");

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", verificarToken, me);

module.exports = router;
