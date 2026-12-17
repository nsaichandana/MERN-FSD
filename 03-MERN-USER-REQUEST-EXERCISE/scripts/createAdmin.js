const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../model/userSchema");

const createAdmin = async () => {
  await connectDB();
  try {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_AGE } = process.env;
    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || !ADMIN_AGE) {
      throw new Error("Set ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_AGE in .env");
    }
    if (await User.exists({ role: "ADMIN" })) {
      console.log("ADMIN already exists");
      return;
    }
    const password = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await User.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, password, age: ADMIN_AGE, role: "ADMIN" });
    console.log("ADMIN created");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();