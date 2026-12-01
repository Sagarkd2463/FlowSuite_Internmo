import {
  createOrganization,
  getOrganization,
  updateOrganization,
  deleteOrganization,
} from "../services/organizationService.js";

// CREATE ORGANIZATION
export const createOrganization = async (req, res) => {
  const organization = await createOrganization(req.user._id, req.body);

  res.status(201).json({
    success: true,
    message: "Organization created successfully",
    data: {
      organization,
      membership: {
        organization: organization._id,
        user: req.user._id,
        role: "OWNER",
        status: "ACTIVE",
      },
    },
  });
};

// GET ORGANIZATION
export const getOrganization = async (req, res) => {
  const result = await getOrganization(req.params.organizationId, req.user._id);

  res.status(200).json({
    success: true,
    message: "Organization fetched successfully",
    data: result,
  });
};

// UPDATE ORGANIZATION
export const updateOrganization = async (req, res) => {
  const organization = await updateOrganization(
    req.params.organizationId,
    req.user._id,
    req.body,
  );

  res.status(200).json({
    success: true,
    message: "Organization updated successfully",
    data: {
      organization,
    },
  });
};

// DELETE ORGANIZATION
export const deleteOrganization = async (req, res) => {
  await deleteOrganization(req.params.organizationId, req.user._id);

  res.status(200).json({
    success: true,
    message: "Organization deleted successfully",
  });
};
