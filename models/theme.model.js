const mongoose = require("mongoose");

const colorGroupSchema = {
  backgroundColor: { type: String, required: true },
  buttonColor1: { type: String, required: true },
  buttonColor2: { type: String, required: true },
  textColor: { type: String, required: true },
};

const themeSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
      unique: true,
    },
    light: {
      type: colorGroupSchema,
      required: true,
    },
    dark: {
      type: colorGroupSchema,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Theme", themeSchema);
