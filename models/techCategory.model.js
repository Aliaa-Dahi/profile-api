const mongoose = require("mongoose");

const techCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 1,
      maxlength: 50,
    },
    order: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    collation: { locale: "en", strength: 2 },
  }
);

module.exports = mongoose.model("TechCategory", techCategorySchema);
