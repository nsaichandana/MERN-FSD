
const User = require("../model/userSchema");

// Helper: build an error that the error middleware understands
const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Validate the PLAIN password (before hashing)
const validatePassword = (password) => {
  const messages = [];

  if (typeof password !== "string" || password.length === 0) {
    messages.push("Password is required");
  } else {
    if (password.length < 8) messages.push("Password must be at least 8 characters");
    if (!/[a-z]/.test(password)) messages.push("Password must contain a lowercase letter");
    if (!/[A-Z]/.test(password)) messages.push("Password must contain an uppercase letter");
    if (!/[^A-Za-z0-9]/.test(password)) messages.push("Password must contain a special character");
  }

  if (messages.length > 0) {
    const error = new Error("Validation failed");
    error.name = "ValidationError";
    error.errors = {};
    messages.forEach((message, index) => {
      error.errors[`password${index}`] = { message };
    });
    throw error;
  }
};

const createUser = async (data) => {
  validatePassword(data.password);

  const user = await User.create(data);
  return user;
};

const getAllUsers = async () => {
  return await User.find();
};

const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) throw createError(404, "User not found");
  return user;
};

const updateUser = async (id, data) => {
  const user = await User.findById(id);
  if (!user) throw createError(404, "User not found");

  if (!data || Object.keys(data).length === 0) {
    throw createError(400, "No fields provided to update");
  }

  if (data.password !== undefined) {
    validatePassword(data.password);
  }

  Object.assign(user, data);
  await user.save();

  return user;
};

const deleteUser = async (id) => {
  const user = await User.findByIdAndDelete(id);
  if (!user) throw createError(404, "User not found");
  return user;
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
};
