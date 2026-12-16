const User = require("../model/userSchema");

const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const createUser = async (data) => {
  const user = await User.create(data);
  return user;
};

const getAllUsers = async () => {
  const users = await User.find();
  return users;
};

const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) {
    throw createError(404, "User not found");
  }
  return user;
};

const updateUser = async (id, data) => {
  if (!data || Object.keys(data).length === 0) {
    throw createError(400, "No fields provided to update");
  }
  const user = await User.findById(id);
  if (!user) {
    throw createError(404, "User not found");
  }
  Object.assign(user, data);
  await user.save();
  return user;
};

const deleteUser = async (id) => {
  const user = await User.findByIdAndDelete(id);
  if (!user) {
    throw createError(404, "User not found");
  }
  return user;
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
};
 