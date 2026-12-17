
const mongoose = require("mongoose");
const User = require("../model/userSchema");

const getAllUsers = async () => {
  return await User.find();
};

const getUserById = async (userId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    const error = new Error("Invalid user id");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

const updateUser = async (userId, updateData, loggedInUser) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    const error = new Error("Invalid user id");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  if (Object.keys(updateData).length === 0) {
    const error = new Error("No fields provided to update");
    error.statusCode = 400;
    throw error;
  }

  const isAdmin = loggedInUser.role === "ADMIN";
  const isOwner = loggedInUser._id.toString() === userId.toString();

  if (!isOwner && !isAdmin) {
    const error = new Error(
      "Access denied: you can only access your own profile"
    );
    error.statusCode = 403;
    throw error;
  }

  const allowedFields = ["name", "email", "age", "password"];

  for (const field of allowedFields) {
    if (updateData[field] !== undefined) {
      user[field] = updateData[field];
    }
  }

  if (updateData.role !== undefined) {
    if (!isAdmin) {
      const error = new Error("Only ADMIN can change a role");
      error.statusCode = 403;
      throw error;
    }

    if (!["USER", "ADMIN"].includes(updateData.role)) {
      const error = new Error("Invalid role");
      error.statusCode = 400;
      throw error;
    }

    user.role = updateData.role;
  }

  await user.save();
  return user;
};

const deleteUser = async (userId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    const error = new Error("Invalid user id");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  await User.findByIdAndDelete(userId);

  return user;
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};




