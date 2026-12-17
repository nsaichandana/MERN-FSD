
const User = require("../model/userSchema");

const registerUser = async (userData) => {
  const { name, email, password, age } = userData || {};

  // role is never taken from the body: register always creates a USER.
  // Missing/invalid fields are reported by the schema as "Validation failed";
  // a duplicate email is reported by MongoDB (code 11000) as 409.
  const user = await User.create({
    name,
    email,
    password,
    age,
    role: "USER",
  });

  return user;
};

const loginUser = async (email, password) => {
  if (!email || !password) {
    const error = new Error("Email and password are required");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  }).select("+password");

  if (!user) {
    const error = new Error("User not found with this email");
    error.statusCode = 404;
    throw error;
  }

  const isPasswordCorrect = await user.comparePassword(password);

  if (!isPasswordCorrect) {
    const error = new Error("Incorrect password");
    error.statusCode = 401;
    throw error;
  }

  return user;
};

const getLoggedInUser = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("User no longer exists");
    error.statusCode = 401;
    throw error;
  }

  return user;
};

module.exports = {
  registerUser,
  loginUser,
  getLoggedInUser,
};

