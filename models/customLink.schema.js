const mongoose = require("mongoose");

const customLinkSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      minlength: 1,
      maxlength: 50,
      trim: true,
    },
    url: {
      type: String,
      required: true,
      maxlength: 2048,
      trim: true,
    },
  },
  { _id: false }
);

module.exports = customLinkSchema;
