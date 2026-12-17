const mongoose = require("mongoose");
const User = require("../model/userSchema");
const Request = require("../model/requestSchema");
const { AppError } = require("../middleware/errorMiddleware");

const getAllUsers = () => User.find();

const getUserById = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError(400, "Invalid user id");
  const user = await User.findById(id);
  if (!user) throw new AppError(404, "User not found");
  return user;
};

const deleteUser = async (id) => {
  const user = await getUserById(id);
  if (user.role === "ADMIN") throw new AppError(403, "ADMIN account cannot be deleted");

  const { deletedCount } = await Request.deleteMany({ user: user._id });
  await user.deleteOne();
  return deletedCount;
};

module.exports = { getAllUsers, getUserById, deleteUser };