import Organization from "../model/Organization";
import crypto from "crypto";

// Generate URL-friendly slug
const generateSlug = (name) => {
  const baseSlug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return baseSlug || "organization";
};

// Generate a unique slug
export const generateUniqueSlug = async (
  name,
  excludeOrganizationId = null,
) => {
  const baseSlug = generateSlug(name);

  let slug = baseSlug;
  let exists = true;

  while (exists) {
    const query = { slug };

    if (excludeOrganizationId) {
      query._id = { $ne: excludeOrganizationId };
    }

    exists = await Organization.exists(query);

    if (exists) {
      slug = `${baseSlug}-${crypto.randomBytes(3).toString("hex")}`;
    }
  }

  return slug;
};
