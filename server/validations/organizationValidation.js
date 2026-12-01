import { body, param } from "express-validator";

// CREATE ORGANIZATION
export const createOrganizationValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Organization name is required")
    .isLength({ min: 2, max: 120 })
    .withMessage("Organization name must be between 2 and 120 characters"),

  body("description")
    .optional()
    .isString()
    .withMessage("Description must be a string")
    .trim()
    .isLength({ max: 500 })
    .withMessage("Description cannot exceed 500 characters"),
];

// ORGANIZATION ID VALIDATION
export const organizationIdValidation = [
  param("organizationId").isMongoId().withMessage("Invalid organization ID"),
];

// UPDATE ORGANIZATION
export const updateOrganizationValidation = [
  param("organizationId").isMongoId().withMessage("Invalid organization ID"),

  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Organization name cannot be empty")
    .isLength({ min: 2, max: 120 })
    .withMessage("Organization name must be between 2 and 120 characters"),

  body("description")
    .optional()
    .isString()
    .withMessage("Description must be a string")
    .trim()
    .isLength({ max: 500 })
    .withMessage("Description cannot exceed 500 characters"),
];
