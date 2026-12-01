import express from "express";

import {
  createOrganization,
  getOrganization,
  updateOrganization,
  deleteOrganization,
} from "../controllers/organizationController.js";

import { authUser } from "../middleware/authMiddleware.js";

import {
  createOrganizationValidation,
  organizationIdValidation,
  updateOrganizationValidation,
} from "../validations/organizationValidation.js";

const router = express.Router();

// All organization routes require authentication.
router.use(authUser);

// POST /api/organizations
router.post("/", createOrganizationValidation, createOrganization);

// GET /api/organizations/:organizationId
router.get("/:organizationId", organizationIdValidation, getOrganization);

// PATCH /api/organizations/:organizationId
router.patch(
  "/:organizationId",
  updateOrganizationValidation,
  updateOrganization,
);

// DELETE /api/organizations/:organizationId
router.delete("/:organizationId", organizationIdValidation, deleteOrganization);

export default router;
