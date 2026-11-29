
const mongoose = require("mongoose");

const exchangeRequestSchema = new mongoose.Schema(
  {
    requesterUid: {
      type: String,
      required: true,
    },

    recipientUid: {
      type: String,
      required: true,
    },

    offeredSkill: {
      type: String,
      required: true,
      trim: true,
    },

    requestedSkill: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

const ExchangeRequest = mongoose.model(
  "ExchangeRequest",
  exchangeRequestSchema
);

module.exports = ExchangeRequest;
