import User from "../model/User.js";
import { hashPassword, comparePassword } from "../utils/password.js";

// GET CURRENT USER PROFILE
export const getUserProfile = async (userId) => {
  const user = await User.findById(userId);

  if (!user || !user.isActive) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

// UPDATE USER PROFILE
export const updateUserProfile = async (userId, updates) => {
  const user = await User.findById(userId);

  if (!user || !user.isActive) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  if (updates.name !== undefined) {
    user.name = updates.name;
  }

  await user.save();

  return user;
};

// CHANGE PASSWORD
export const changeUserPassword = async (
  userId,
  { currentPassword, newPassword },
) => {
  const user = await User.findById(userId).select(
    "+password +refreshTokenHash",
  );

  if (!user || !user.isActive) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const isPasswordValid = await comparePassword(currentPassword, user.password);

  if (!isPasswordValid) {
    const error = new Error("Current password is incorrect");
    error.statusCode = 400;
    throw error;
  }

  if (currentPassword === newPassword) {
    const error = new Error(
      "New password must be different from current password",
    );
    error.statusCode = 400;
    throw error;
  }

  user.password = await hashPassword(newPassword, 12);

  // Force the user to authenticate again on other sessions.
  user.refreshTokenHash = undefined;

  await user.save();

  return true;
};
