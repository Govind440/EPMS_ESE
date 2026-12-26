import express from "express";
import authController from "./auth.controller.js";
import validate from "../../middleware/validate.js";
import authenticate from "../../middleware/authenticate.js";
import { loginSchema, changePasswordSchema } from "./auth.validator.js";

const router = express.Router();

router.post("/login", validate(loginSchema), authController.login);
router.post("/logout", authenticate, authController.logout);
router.post("/refresh", authController.refreshToken); // for refresh token store
router.get("/me", authenticate, authController.getCurrentUser);
router.patch(
  "/change-password",
  authenticate,
  validate(changePasswordSchema),
  authController.changePassword
);

export default router;
