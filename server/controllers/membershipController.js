import {
  createMembership,
  getMembershipById,
  getOrganizationMemberships,
  updateMembership,
  removeMembership,
} from "../services/membershipService.js";

// Create membership
export const createMembership = async (req, res) => {
  const membership = await createMembership({
    userId: req.body.userId,
    organizationId: req.params.organizationId,
    role: req.body.role || "MEMBER",
    actorId: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Membership invitation created successfully.",
    data: membership,
  });
};

// Get all organization memberships
export const getOrganizationMemberships = async (req, res) => {
  const result = await getOrganizationMemberships({
    organizationId: req.params.organizationId,
    actorId: req.user._id,
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 10,
    status: req.query.status,
    role: req.query.role,
  });

  res.status(200).json({
    success: true,
    message: "Memberships fetched successfully.",
    data: result.memberships,
    pagination: result.pagination,
  });
};

// Get membership by ID
export const getMembershipById = async (req, res) => {
  const membership = await getMembershipById({
    membershipId: req.params.membershipId,
    organizationId: req.params.organizationId,
    actorId: req.user._id,
  });

  res.status(200).json({
    success: true,
    message: "Membership fetched successfully.",
    data: membership,
  });
};

// Update membership
export const updateMembership = async (req, res) => {
  const membership = await updateMembership({
    membershipId: req.params.membershipId,
    organizationId: req.params.organizationId,
    actorId: req.user._id,
    role: req.body.role,
    status: req.body.status,
  });

  res.status(200).json({
    success: true,
    message: "Membership updated successfully.",
    data: membership,
  });
};

// Delete membership
export const removeMembership = asyncHandler(async (req, res) => {
  const result = await removeMembership({
    membershipId: req.params.membershipId,
    organizationId: req.params.organizationId,
    actorId: req.user._id,
  });

  res.status(200).json({
    success: true,
    message: result.message,
  });
});
