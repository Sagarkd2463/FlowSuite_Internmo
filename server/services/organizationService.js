import Organization from "../model/Organization.js";
import Membership from "../model/Membership.js";
import { getOrCheckActiveMembership } from "../utils/helper.js";
import { generateUniqueSlug } from "../utils/slug.js";

// CREATE ORGANIZATION
export const createOrganization = async (userId, data) => {
  const existingMembership = await Membership.findOne({
    user: userId,
    status: "ACTIVE",
  });

  if (existingMembership) {
    throw Error("You already belong to an active organization");
  }

  const slug = await generateUniqueSlug(data.name);

  let organization;

  try {
    organization = await Organization.create({
      name: data.name,
      slug,
      owner: userId,
      description: data.description || "",
    });

    await Membership.create({
      user: userId,
      organization: organization._id,
      role: "OWNER",
      status: "ACTIVE",
    });

    return organization;
  } catch (error) {
    // Compensate if membership creation fails.
    if (organization) {
      await Organization.findByIdAndDelete(organization._id);
    }

    if (error.code === 11000) {
      throw Error("Organization name or slug already exists");
    }

    throw error;
  }
};

// GET ORGANIZATION
export const getOrganization = async (organizationId, userId) => {
  const membership = await getOrCheckActiveMembership(userId, organizationId);

  const organization = await Organization.findOne({
    _id: organizationId,
    isActive: true,
  }).populate("owner", "name email");

  if (!organization) {
    throw Error("Organization not found");
  }

  return {
    organization,
    role: membership.role,
  };
};

// UPDATE ORGANIZATION
export const updateOrganization = async (organizationId, userId, data) => {
  const membership = await getActiveMembership(userId, organizationId);

  if (membership.role !== "OWNER") {
    throw Error("Only the organization Owner can update organization settings");
  }

  const organization = await Organization.findOne({
    _id: organizationId,
    isActive: true,
  });

  if (!organization) {
    throw Error("Organization not found");
  }

  if (data.name !== undefined) {
    organization.name = data.name;
    organization.slug = await generateUniqueSlug(data.name);
  }

  if (data.description !== undefined) {
    organization.description = data.description;
  }

  await organization.save();

  return organization;
};

// DELETE ORGANIZATION
export const deleteOrganization = async (organizationId, userId) => {
  const membership = await getActiveMembership(userId, organizationId);

  if (membership.role !== "OWNER") {
    throw Error("Only the organization Owner can delete the organization");
  }

  const organization = await Organization.findOne({
    _id: organizationId,
    isActive: true,
  });

  if (!organization) {
    throw Error("Organization not found");
  }

  // Remove organization memberships.
  await Membership.deleteMany({
    organization: organizationId,
  });

  // Delete organization.
  await Organization.findByIdAndDelete(organizationId);

  return true;
};
