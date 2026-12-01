import express from "express";

import {
  register,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";

import { authUser } from "../middleware/authMiddleware.js";

import {
  registerValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
} from "../validations/authValidation.js";

const router = express.Router();

// Public routes
router.post("/register", registerValidation, register);

router.post("/login", loginValidation, login);

router.post("/refresh", refresh);

router.post("/forgot-password", forgotPasswordValidation, forgotPassword);

router.post("/reset-password", resetPasswordValidation, resetPassword);

// Protected routes
router.post("/logout", authUser, logout);

export default router;
