import { body, param, query } from "express-validator";

const validRoles = ["ADMIN", "MANAGER", "MEMBER"];
const validStatuses = ["ACTIVE", "INVITED", "REMOVED"];

// Create membership
export const createMembershipValidator = [
  param("organizationId").isMongoId().withMessage("Invalid organization ID."),

  body("userId")
    .notEmpty()
    .withMessage("User ID is required.")
    .isMongoId()
    .withMessage("Invalid user ID."),

  body("role")
    .optional()
    .isIn(validRoles)
    .withMessage("Role must be ADMIN, MANAGER, or MEMBER."),
];

// Get organization memberships
export const getMembershipsValidator = [
  param("organizationId").isMongoId().withMessage("Invalid organization ID."),

  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer."),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100."),

  query("status")
    .optional()
    .isIn(validStatuses)
    .withMessage("Invalid membership status."),

  query("role")
    .optional()
    .isIn(["OWNER", ...validRoles])
    .withMessage("Invalid membership role."),
];

// Get membership by ID
export const getMembershipValidator = [
  param("organizationId").isMongoId().withMessage("Invalid organization ID."),

  param("membershipId").isMongoId().withMessage("Invalid membership ID."),
];

// Update membership
export const updateMembershipValidator = [
  param("organizationId").isMongoId().withMessage("Invalid organization ID."),

  param("membershipId").isMongoId().withMessage("Invalid membership ID."),

  body("role")
    .optional()
    .isIn(validRoles)
    .withMessage("Invalid membership role."),

  body("status")
    .optional()
    .isIn(validStatuses)
    .withMessage("Invalid membership status."),
];

// Delete membership
export const deleteMembershipValidator = [
  param("organizationId").isMongoId().withMessage("Invalid organization ID."),

  param("membershipId").isMongoId().withMessage("Invalid membership ID."),
];
