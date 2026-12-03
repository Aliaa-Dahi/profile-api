const jwt = require("jsonwebtoken");
const crypto = require("node:crypto");

const signToken = (adminId) => {
  return jwt.sign({ id: adminId }, process.env.SECRET_KEY, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

const verifyToken = (token) => {
  return jwt.verify(token, process.env.SECRET_KEY);
};

const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

module.exports = { signToken, verifyToken, hashToken };
