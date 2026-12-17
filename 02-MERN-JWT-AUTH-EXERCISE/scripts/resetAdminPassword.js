
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../model/userSchema");

const resetPassword = async () => {
  try {
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
      throw new Error(
        "ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env"
      );
    }

    await connectDB();

    const user = await User.findOne({
      email: process.env.ADMIN_EMAIL.toLowerCase().trim(),
      role: "ADMIN",
    });

    if (!user) {
      throw new Error("Admin account not found");
    }

    user.password = process.env.ADMIN_PASSWORD;
    await user.save();

    console.log("Admin password reset successfully");
  } catch (error) {
    console.error("Password reset failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

resetPassword();

