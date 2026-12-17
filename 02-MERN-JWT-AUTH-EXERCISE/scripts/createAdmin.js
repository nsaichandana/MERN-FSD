
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../model/userSchema");

const createAdmin = async () => {
  try {
    const requiredFields = [
      "MONGO_URI",
      "ADMIN_NAME",
      "ADMIN_EMAIL",
      "ADMIN_PASSWORD",
      "ADMIN_AGE",
    ];

    const missingFields = requiredFields.filter(
      (field) => !process.env[field]
    );

    if (missingFields.length > 0) {
      throw new Error(
        `Missing environment variables: ${missingFields.join(", ")}`
      );
    }

    await connectDB();

    const adminEmail = process.env.ADMIN_EMAIL.toLowerCase().trim();
    const adminAge = Number(process.env.ADMIN_AGE);

    if (!Number.isInteger(adminAge) || adminAge < 18) {
      throw new Error("ADMIN_AGE must be a valid number of at least 18");
    }

    const existingAdmin = await User.findOne({ role: "ADMIN" });

    if (existingAdmin) {
      console.log("An admin account already exists.");
      return;
    }

    const existingUser = await User.findOne({ email: adminEmail });

    if (existingUser) {
      throw new Error(
        "This email is already registered as a normal user."
      );
    }

    const admin = await User.create({
      name: process.env.ADMIN_NAME,
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD,
      age: adminAge,
      role: "ADMIN",
    });

    console.log("Admin account created successfully.");
    console.log("Admin email:", admin.email);
  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

createAdmin();

