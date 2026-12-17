const requestServices = require("../service/requestServices");

const send = (res, status, message, data) =>
  res.status(status).json({ success: true, message, data });

const sendList = (res, data) =>
  res.status(200).json({ success: true, message: "Requests fetched successfully", count: data.length, data });

const createRequest = async (req, res) => {
  const request = await requestServices.createRequest(req.body || {}, req.user);
  send(res, 201, "Request created successfully", request);
};

const getMyRequests = async (req, res) => {
  sendList(res, await requestServices.getMyRequests(req.user._id));
};

const getAllRequests = async (req, res) => {
  sendList(res, await requestServices.getAllRequests());
};

const getRequestById = async (req, res) => {
  const request = await requestServices.getRequestById(req.params.id, req.user);
  send(res, 200, "Request fetched successfully", request);
};

const updateRequest = async (req, res) => {
  const request = await requestServices.updateRequest(req.params.id, req.body || {}, req.user);
  send(res, 200, "Request updated successfully", request);
};

const cancelRequest = async (req, res) => {
  const request = await requestServices.cancelRequest(req.params.id, req.user);
  send(res, 200, "Request cancelled successfully", request);
};

const decideRequest = async (req, res) => {
  const request = await requestServices.decideRequest(req.params.id, req.body || {}, req.user);
  send(res, 200, `Request ${request.status.toLowerCase()} successfully`, request);
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateRequest,
  cancelRequest,
  decideRequest,
};