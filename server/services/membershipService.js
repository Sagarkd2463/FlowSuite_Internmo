import Membership from "../model/Membership.js";
import User from "../model/User.js";
import Organization from "../model/Organization.js";
import { getOrCheckActiveMembership } from "../utils/helper.js";

export const createMembership = async ({
  userId,
  organizationId,
  role = "MEMBER",
  actorId,
}) => {
  await getOrCheckActiveMembership(actorId, organizationId);

  const organization = await Organization.findById(organizationId);

  if (!organization) {
    const error = new Error("Organization not found.");
    error.statusCode = 404;
    throw error;
  }

  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  if (role === "OWNER") {
    const error = new Error(
      "OWNER role cannot be assigned through membership creation.",
    );
    error.statusCode = 400;
    throw error;
  }

  const existingMembership = await Membership.findOne({
    user: userId,
    organization: organizationId,
  });

  if (existingMembership) {
    const error = new Error(
      "This user already has a membership in this organization.",
    );
    error.statusCode = 409;
    throw error;
  }

  const membership = await Membership.create({
    user: userId,
    organization: organizationId,
    role,
    status: "INVITED",
  });

  return membership.populate("user", "name email avatar");
};

export const getOrganizationMemberships = async ({
  organizationId,
  actorId,
  page = 1,
  limit = 10,
  status,
  role,
}) => {
  const actorMembership = await Membership.findOne({
    user: actorId,
    organization: organizationId,
    status: "ACTIVE",
  });

  if (!actorMembership) {
    const error = new Error("You are not a member of this organization.");
    error.statusCode = 403;
    throw error;
  }

  const filter = {
    organization: organizationId,
  };

  if (status) filter.status = status;
  if (role) filter.role = role;

  const skip = (page - 1) * limit;

  const [memberships, total] = await Promise.all([
    Membership.find(filter)
      .populate("user", "name email avatar")
      .populate("organization", "name slug")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Membership.countDocuments(filter),
  ]);

  return {
    memberships,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getMembershipById = async ({
  membershipId,
  organizationId,
  actorId,
}) => {
  const actorMembership = await Membership.findOne({
    user: actorId,
    organization: organizationId,
    status: "ACTIVE",
  });

  if (!actorMembership) {
    const error = new Error("You cannot access this organization.");
    error.statusCode = 403;
    throw error;
  }

  const membership = await Membership.findOne({
    _id: membershipId,
    organization: organizationId,
  })
    .populate("user", "name email avatar")
    .populate("organization", "name slug");

  if (!membership) {
    const error = new Error("Membership not found.");
    error.statusCode = 404;
    throw error;
  }

  return membership;
};

export const updateMembership = async ({
  membershipId,
  organizationId,
  actorId,
  role,
  status,
}) => {
  const actorMembership = await getOrCheckActiveMembership(
    actorId,
    organizationId,
  );

  const membership = await Membership.findOne({
    _id: membershipId,
    organization: organizationId,
  });

  if (!membership) {
    const error = new Error("Membership not found.");
    error.statusCode = 404;
    throw error;
  }

  if (membership.role === "OWNER") {
    const error = new Error(
      "The organization owner cannot be modified through this endpoint.",
    );
    error.statusCode = 403;
    throw error;
  }

  if (actorMembership.role === "ADMIN" && role === "ADMIN") {
    const error = new Error(
      "Only the organization owner can assign the ADMIN role.",
    );
    error.statusCode = 403;
    throw error;
  }

  if (role === "OWNER") {
    const error = new Error(
      "OWNER role cannot be assigned through this endpoint.",
    );
    error.statusCode = 400;
    throw error;
  }

  if (role !== undefined) membership.role = role;
  if (status !== undefined) membership.status = status;

  await membership.save();

  return membership.populate("user", "name email avatar");
};

export const removeMembership = async ({
  membershipId,
  organizationId,
  actorId,
}) => {
  await getOrCheckActiveMembership(actorId, organizationId);

  const membership = await Membership.findOne({
    _id: membershipId,
    organization: organizationId,
  });

  if (!membership) {
    const error = new Error("Membership not found.");
    error.statusCode = 404;
    throw error;
  }

  if (membership.role === "OWNER") {
    const error = new Error("The organization owner cannot be removed.");
    error.statusCode = 403;
    throw error;
  }

  await membership.deleteOne();

  return {
    message: "Membership removed successfully.",
  };
};
