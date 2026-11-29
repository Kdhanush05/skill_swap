
const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
  {
    ownerUid: {
      type: String,
      required: true,
    },

    skill: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1200,
    },

    fileType: {
      type: String,
      enum: ["article", "pdf", "video", "other"],
      required: true,
    },

    resourceUrl: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2048,
      match: /^https?:\/\//i,
    },
  },
  {
    timestamps: true,
  }
);

const Resource = mongoose.model("Resource", resourceSchema);

module.exports = Resource;
