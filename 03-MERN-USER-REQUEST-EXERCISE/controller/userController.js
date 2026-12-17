const userServices = require("../service/userServices");
const requestServices = require("../service/requestServices");

const getAllUsers = async (req, res) => {
  const users = await userServices.getAllUsers();
  res.status(200).json({ success: true, message: "Users fetched successfully", count: users.length, data: users });
};

const getUserById = async (req, res) => {
  const user = await userServices.getUserById(req.params.id);
  res.status(200).json({ success: true, message: "User fetched successfully", data: user });
};

const getUserRequests = async (req, res) => {
  const user = await userServices.getUserById(req.params.id);
  const requests = await requestServices.getMyRequests(user._id);
  res.status(200).json({ success: true, message: "Requests fetched successfully", count: requests.length, data: requests });
};

const deleteUser = async (req, res) => {
  const deletedRequests = await userServices.deleteUser(req.params.id);
  res.status(200).json({ success: true, message: "User and their requests deleted successfully", deletedRequests });
};

module.exports = { getAllUsers, getUserById, getUserRequests, deleteUser };