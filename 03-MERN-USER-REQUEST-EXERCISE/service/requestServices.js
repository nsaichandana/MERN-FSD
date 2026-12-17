const mongoose = require("mongoose");
const Request = require("../model/requestSchema");
const { AppError } = require("../middleware/errorMiddleware");

const EDITABLE = ["loanType", "amount", "tenureMonths", "purpose"];
const USER_FIELDS = "name email role";
const REVIEWER_FIELDS = "name email";

// checks 3 and 4: valid id, then request exists
const findRequest = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError(400, "Invalid request id");
  const request = await Request.findById(id);
  if (!request) throw new AppError(404, "Request not found");
  return request;
};

// check 5: owner only
const ensureOwner = (request, user) => {
  if (!request.user.equals(user._id)) {
    throw new AppError(403, "Access denied: only the owner can edit or cancel this request");
  }
};

// check 6: still PENDING
const ensurePending = (request) => {
  if (request.status !== "PENDING") {
    throw new AppError(409, `Request is already ${request.status} and cannot be changed`);
  }
};

const createRequest = (body, user) => {
  const { loanType, amount, tenureMonths, purpose } = body;
  return Request.create({ user: user._id, loanType, amount, tenureMonths, purpose });
};

const getMyRequests = (userId) => Request.find({ user: userId });

const getAllRequests = () => Request.find().populate("user", USER_FIELDS);

const getRequestById = async (id, user) => {
  const request = await findRequest(id);
  if (user.role !== "ADMIN" && !request.user.equals(user._id)) {
    throw new AppError(403, "Access denied: you can only access your own requests");
  }
  return request.populate([
    { path: "user", select: USER_FIELDS },
    { path: "reviewedBy", select: REVIEWER_FIELDS },
  ]);
};

const updateRequest = async (id, body, user) => {
  const request = await findRequest(id);
  ensureOwner(request, user);
  ensurePending(request);

  const keys = Object.keys(body);
  if (keys.length === 0) throw new AppError(400, "No fields provided to update");
  if (!keys.every((key) => EDITABLE.includes(key))) {
    throw new AppError(400, "Only loanType, amount, tenureMonths and purpose can be edited");
  }

  request.set(body);
  return request.save(); // save() runs the validators
};

const cancelRequest = async (id, user) => {
  const request = await findRequest(id);
  ensureOwner(request, user);
  ensurePending(request);
  request.status = "CANCELLED";
  return request.save();
};

const decideRequest = async (id, body, admin) => {
  const request = await findRequest(id);
  ensurePending(request);

  const { status, remarks } = body;
  if (status !== "APPROVED" && status !== "REJECTED") {
    throw new AppError(400, "Status must be APPROVED or REJECTED");
  }
  if (status === "REJECTED" && (typeof remarks !== "string" || !remarks.trim())) {
    throw new AppError(400, "Remarks are required when rejecting a request");
  }

  request.status = status;
  if (remarks !== undefined) request.remarks = remarks;
  request.reviewedBy = admin._id;
  request.reviewedAt = new Date();
  return request.save();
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