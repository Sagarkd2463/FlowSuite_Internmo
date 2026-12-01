import crypto from "crypto";
import { generateAccessToken, generateRefreshToken } from "../utils/token.js";
import Membership from "../model/Membership.js";

export const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const createAuthResponse = (user) => {
  return {
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      isActive: user.isActive,
      createdAt: user.createdAt,
    },
  };
};

export const issueTokens = async (user) => {
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  return {
    accessToken,
    refreshToken,
  };
};

// Verify active organization membership
export const getOrCheckActiveMembership = async (userId, organizationId) => {
  const membership = await Membership.findOne({
    user: userId,
    organization: organizationId,
    status: "ACTIVE",
  });

  if (!membership) {
    throw Error("You do not have access to this organization");
  }

  return membership;
};

const generateUniqueSlug = async (
  name,
  excludeOrganizationId = null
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