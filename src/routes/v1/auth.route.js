const express = require("express");
const validate = require("../../middlewares/validate");
const {authController} = require("../../controllers");

const router = express.Router();

router.post("/register", validate(authController.register.validation), authController.register.handler);
router.post("/login", validate(authController.login.validation), authController.login.handler);
router.post("/forgot-password", validate(authController.forgotPassword.validation), authController.forgotPassword.handler);
router.post("/reset-password", validate(authController.resetPassword.validation), authController.resetPassword.handler);

module.exports = router;
