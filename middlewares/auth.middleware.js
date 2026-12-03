const Session = require("../models/session.model.js");
const Admin = require("../models/admin.model.js");
const { verifyToken, hashToken } = require("../utils/jwt.js");
const { sendError } = require("../utils/response.js");

const protect = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return sendError(res, 401, "Not authenticated.");
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    return sendError(res, 401, "Not authenticated.");
  }

  const tokenHash = hashToken(token);

  const session = await Session.findOne({ tokenHash });

  if (!session) {
    return sendError(res, 401, "Not authenticated.");
  }

  if (session.expiresAt < new Date()) {
    await Session.deleteOne({ _id: session._id });
    return sendError(res, 401, "Not authenticated.");
  }

  const admin = await Admin.findById(payload.id).select("-password");

  if (!admin) {
    return sendError(res, 401, "Not authenticated.");
  }

  req.admin = admin;
  req.session = session;

  next();
};

module.exports = { protect };
