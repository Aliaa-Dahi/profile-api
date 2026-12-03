const mongoose = require("mongoose");

const tagSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 1,
      maxlength: 50,
    },
  },
  {
    timestamps: true,
    collation: { locale: "en", strength: 2 },
  }
);

module.exports = mongoose.model("Tag", tagSchema);
