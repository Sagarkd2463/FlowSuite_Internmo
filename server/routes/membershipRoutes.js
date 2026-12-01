import express from "express";

import {
  createMembership,
  getOrganizationMemberships,
  getMembershipById,
  updateMembership,
  removeMembership,
} from "../controllers/membershipController.js";

import {
  createMembershipValidator,
  getMembershipsValidator,
  getMembershipValidator,
  updateMembershipValidator,
  deleteMembershipValidator,
} from "../validations/membershipValidation.js";

import { authUser } from "../middleware/authMiddleware.js";

const router = express.Router();

// All membership routes require authentication.
router.use(authUser);

// Create membership invitation
router.post(
  "/organizations/:organizationId/members",
  createMembershipValidator,
  createMembership,
);

// Get all memberships of an organization
router.get(
  "/organizations/:organizationId/members",
  getMembershipsValidator,
  getOrganizationMemberships,
);

// Get membership by ID
router.get(
  "/organizations/:organizationId/members/:membershipId",
  getMembershipValidator,
  getMembershipById,
);

// Update membership role or status
router.patch(
  "/organizations/:organizationId/members/:membershipId",
  updateMembershipValidator,
  updateMembership,
);

// Remove membership
router.delete(
  "/organizations/:organizationId/members/:membershipId",
  deleteMembershipValidator,
  removeMembership,
);

export default router;
