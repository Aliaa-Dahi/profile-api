const mongoose = require("mongoose");

const gigSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 150,
    },
    url: {
      type: String,
      required: true,
      maxlength: 2048,
    },
    platform: {
      type: String,
      default: null,
      trim: true,
      maxlength: 100,
    },
    image: {
      type: String,
      default: null,
    },
    publicId: {
      type: String,
      default: null,
    },
    order: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Gig", gigSchema);
