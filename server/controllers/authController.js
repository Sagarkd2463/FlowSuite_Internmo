import {
  refreshAccessToken,
  registerUser,
  resetPassword,
  forgotPassword,
  loginUser,
  logoutUser,
} from "../services/authService.js";

const setAuthCookies = (res, tokens) => {
  res.cookie("accessToken", tokens.accessToken, {
    maxAge: 15 * 60 * 1000,
  });

  res.cookie("refreshToken", tokens.refreshToken, {
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const clearAuthCookies = (res) => {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
};

// REGISTER
export const register = async (req, res) => {
  const result = await registerUser(req.body);

  setAuthCookies(res, result);

  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: {
      user: result.user,
    },
  });
};

// LOGIN
export const login = async (req, res) => {
  const result = await loginUser(req.body);

  setAuthCookies(res, result);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      user: result.user,
    },
  });
};

// REFRESH TOKEN
export const refresh = async (req, res) => {
  const result = await refreshAccessToken(req.cookies?.refreshToken);

  setAuthCookies(res, result);

  res.status(200).json({
    success: true,
    message: "Access token refreshed",
  });
};

// LOGOUT
export const logout = async (req, res) => {
  await logoutUser(req.user._id);

  clearAuthCookies(res);

  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

// FORGOT PASSWORD
export const forgotPassword = async (req, res) => {
  const result = await forgotPassword(req.body.email);

  const response = {
    success: true,
    message:
      "If the account exists, password reset instructions will be provided.",
  };

  res.status(200).json(response);
};

// RESET PASSWORD
export const resetPassword = async (req, res) => {
  await resetPassword(req.body);

  clearAuthCookies(res);

  res.status(200).json({
    success: true,
    message: "Password reset successful. Please login again.",
  });
};
