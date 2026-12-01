import crypto from "crypto";
import jwt from "jsonwebtoken";
import User from "../model/User.js";
import { hashPassword, comparePassword } from "../utils/password.js";
import { hashToken, createAuthResponse, issueTokens } from "../utils/helper.js";

// REGISTER
export const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    const error = new Error("Email is already registered");
    error.statusCode = 409;
    throw error;
  }

  const hashedPassword = await hashPassword(password, 12);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
  });

  const tokens = await issueTokens(user);

  return {
    ...createAuthResponse(user),
    ...tokens,
  };
};

// LOGIN
export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select(
    "+password +refreshTokenHash",
  );

  if (!user || !user.isActive) {
    const error = new Error("User not found");
    error.statusCode = 401;
    throw error;
  }

  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const tokens = await issueTokens(user);

  return {
    ...createAuthResponse(user),
    ...tokens,
  };
};

// REFRESH ACCESS TOKEN
export const refreshAccessToken = async (refreshToken) => {
  if (!refreshToken) {
    const error = new Error("Refresh token is required");
    error.statusCode = 401;
    throw error;
  }

  let decoded;

  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    const error = new Error("Invalid or expired refresh token");
    error.statusCode = 401;
    throw error;
  }

  if (decoded.type !== "refresh") {
    const error = new Error("Invalid refresh token");
    error.statusCode = 401;
    throw error;
  }

  const user = await User.findById(decoded.sub).select("+refreshTokenHash");

  if (!User || !user.isActive || !user.refreshTokenHash) {
    const error = new Error("Session is invalid. Please login again.");
    error.statusCode = 401;
    throw error;
  }

  const incomingTokenHash = hashToken(refreshToken);

  if (incomingTokenHash !== user.refreshTokenHash) {
    const error = new Error("Refresh token has already been used or revoked");
    error.statusCode = 401;
    throw error;
  }

  // Rotate both tokens and store the new refresh-token hash.
  const tokens = await issueTokens(user);

  return tokens;
};

// LOGOUT
export const logoutUser = async (userId) => {
  await User.findByIdAndUpdate(userId, {
    $unset: {
      refreshTokenHash: 1,
    },
  });

  return true;
};

// FORGOT PASSWORD
export const forgotPassword = async (email) => {
  const user = await User.findOne({ email });

  // Return the same result whether or not the account exists.
  if (!user || !user.isActive) {
    return {};
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  const resetTokenHash = hashToken(resetToken);

  user.passwordResetTokenHash = resetTokenHash;
  user.passwordResetExpires = Date.now() + 15 * 60 * 1000;

  await user.save();

  return {};
};

// RESET PASSWORD
export const resetPassword = async ({ token, password }) => {
  const resetTokenHash = hashToken(token);

  const user = await User.findOne({
    passwordResetTokenHash: resetTokenHash,
    passwordResetExpires: { $gt: new Date() },
    isActive: true,
  }).select("+passwordResetTokenHash +passwordResetExpires");

  if (!user) {
    const error = new Error("Invalid or expired password reset token");
    error.statusCode = 400;
    throw error;
  }

  user.password = await hashPassword(password, 12);

  user.passwordResetTokenHash = undefined;
  user.passwordResetExpires = undefined;

  // Revoke the existing refresh session after password reset.
  user.refreshTokenHash = undefined;

  await user.save();

  return true;
};
