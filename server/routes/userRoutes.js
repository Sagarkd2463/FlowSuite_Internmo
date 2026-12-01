import express from "express";

import {
  getProfile,
  updateProfile,
  changePassword,
} from "../controllers/userController.js";

import { authUser } from "../middleware/authMiddleware.js";

import {
  updateProfileValidation,
  changePasswordValidation,
} from "../validations/userValidation.js";

const router = express.Router();

// All user routes require authentication.
router.use(authUser);

// GET /api/users/me
router.get("/me", getProfile);

// PATCH /api/users/me
router.patch("/me", updateProfileValidation, updateProfile);

// PATCH /api/users/me/password
router.patch("/me/password", changePasswordValidation, changePassword);

export default router;
