import {
  getUserProfile,
  updateUserProfile,
  changeUserPassword,
} from "../services/userService.js";

const clearAuthCookies = (res) => {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
};

// GET CURRENT USER
export const getProfile = async (req, res) => {
  const user = await getUserProfile(req.user._id);

  res.status(200).json({
    success: true,
    message: "Profile fetched successfully",
    data: {
      user,
    },
  });
};

// UPDATE PROFILE
export const updateProfile = async (req, res) => {
  const user = await updateUserProfile(req.user._id, req.body);

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    data: {
      user,
    },
  });
};

// CHANGE PASSWORD
export const changePassword = async (req, res) => {
  await changeUserPassword(req.user._id, req.body);

  clearAuthCookies(res);

  res.status(200).json({
    success: true,
    message: "Password changed successfully. Please login again.",
  });
};
