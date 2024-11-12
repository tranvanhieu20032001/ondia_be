const express = require("express")
const router = express.Router()

const { register, login, logout, refreshToken } = require("../controllers/authController")

router.route("/register").post(register)
router.route("/login").post(login)
router.route("/refreshToken").get(refreshToken)
router.route("/logout").get(logout)

module.exports = router
