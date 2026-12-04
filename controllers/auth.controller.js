const bcrypt = require("bcrypt");
const ms = require("ms");
const Admin = require("../models/admin.model.js");
const Session = require("../models/session.model.js");
const { signToken, hashToken } = require("../utils/jwt.js");
const { sendSuccess, sendError } = require("../utils/response.js");

// ms is a function provided by an npm package called ms.
// It converts human-readable time strings into milliseconds.
const cookieMaxAge = () => ms(process.env.JWT_EXPIRES_IN || "7d");

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
};

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return sendError(res, 400, "Email and password are required.");
  }

  const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
  const isMatch = await bcrypt.compare(password, admin.password);

  if (!admin || !isMatch) {
    return sendError(res, 401, "Invalid email or password.");
  }

  const token = signToken(admin._id);
  const tokenHash = hashToken(token);

  const expiresAt = new Date(Date.now() + cookieMaxAge());

  await Session.create({
    tokenHash,
    expiresAt,
    adminId: admin._id,
  });

  res.cookie("token", token, { ...COOKIE_OPTIONS, maxAge: cookieMaxAge() });

  return sendSuccess(res, 200, "Logged in successfully.", {
    admin: {
      id: admin._id,
      name: admin.name,
      title: admin.title,
      loginEmail: admin.email,
    },
  });
};

const logout = async (req, res) => {
  await Session.deleteOne({ _id: req.session._id });

  res.clearCookie("token");

  return sendSuccess(res, 200, "Logged out successfully.");
};

const logoutAll = async (req, res) => {
  await Session.deleteMany({ adminId: req.admin._id });

  res.clearCookie("token");

  return sendSuccess(res, 200, "Logged out from all devices successfully.");
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return sendError(res, 400, "Current password and new password are required.");
  }

  if (newPassword.length < 8) {
    return sendError(res, 400, "New password must be at least 8 characters.");
  }

  const admin = await Admin.findById(req.admin._id);

  const isMatch = await bcrypt.compare(currentPassword, admin.password);
  if (!isMatch) {
    return sendError(res, 401, "Current password is incorrect.");
  }

  if (currentPassword === newPassword) {
    return sendError(res, 400, "New password must differ from the current password.");
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  admin.password = hashedPassword;
  await admin.save();

  await Session.deleteMany({ adminId: admin._id });

  res.clearCookie("token");

  return sendSuccess(res, 200, "Password changed successfully. Please log in again.");
};

const getMe = async (req, res) => {
  const { _id, email, name, title, description, profileImage, githubUrl, linkedinUrl, resumeUrl, customLinks } = req.admin;

  return sendSuccess(res, 200, "Authentication verified.", {
    admin: { id: _id, email, name, title, description, profileImage, githubUrl, linkedinUrl, resumeUrl, customLinks },
  });
};

module.exports = { login, logout, logoutAll, changePassword, getMe };
