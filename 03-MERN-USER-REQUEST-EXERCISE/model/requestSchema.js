const mongoose = require("mongoose");

const AMOUNT_MESSAGE = "Amount must be between 10,000 and 10,000,000";
const TENURE_MESSAGE = "Tenure must be a whole number from 6 to 360 months";
const PURPOSE_MESSAGE = "Purpose must be 10 to 200 characters";

const requestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    loanType: {
      type: String,
      required: [true, "Loan type is required"],
      enum: {
        values: ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"],
        message: "Loan type must be HOME, PERSONAL, EDUCATION or VEHICLE",
      },
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [10000, AMOUNT_MESSAGE],
      max: [10000000, AMOUNT_MESSAGE],
    },
    tenureMonths: {
      type: Number,
      required: [true, "Tenure is required"],
      min: [6, TENURE_MESSAGE],
      max: [360, TENURE_MESSAGE],
      validate: { validator: Number.isInteger, message: TENURE_MESSAGE },
    },
    purpose: {
      type: String,
      required: [true, "Purpose is required"],
      trim: true,
      minlength: [10, PURPOSE_MESSAGE],
      maxlength: [200, PURPOSE_MESSAGE],
    },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED", "CANCELLED"],
      default: "PENDING",
    },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    remarks: {
      type: String,
      trim: true,
      maxlength: [300, "Remarks cannot be more than 300 characters"],
    },
    reviewedAt: { type: Date },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model("Request", requestSchema);