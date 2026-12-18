const mongoose = require("mongoose");
const Request = require("../model/requestSchema");

const createHttpError = (statusCode, message, errors) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (errors) err.errors = errors;
  return err;
};

const validateObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createHttpError(400, "Invalid request id");
  }
};

const findActiveRequestForUser = async (id, user) => {
  validateObjectId(id);

  const request = await Request.findOne({
    _id: id,
    isDeleted: { $ne: true },
  });

  if (!request) {
    throw createHttpError(404, "Request not found");
  }

  if (user.role === "ADMIN" && request.status === "DRAFT") {
    throw createHttpError(404, "Request not found");
  }

  return request;
};

const createDraftService = async (body, userId) => {
  const { loanType, amount, tenureMonths, purpose } = body;

  const draft = await Request.create({
    user: userId,
    loanType,
    amount,
    tenureMonths,
    purpose,
  });

  return draft;
};

const getMyRequestsService = async (userId) => {
  return await Request.find({
    user: userId,
    isDeleted: { $ne: true },
  }).sort({ createdAt: -1 });
};

const getAllRequestsService = async () => {
  return await Request.find({
    status: { $ne: "DRAFT" },
    isDeleted: { $ne: true },
  })
    .populate("user", "name email role")
    .populate("reviewedBy", "name email")
    .sort({ createdAt: -1 });
};

const getRequestByIdService = async (id, user) => {
  const request = await findActiveRequestForUser(id, user);

  if (user.role !== "ADMIN" && !request.user.equals(user._id)) {
    throw createHttpError(
      403,
      "Access denied: you can only access your own requests"
    );
  }

  await request.populate([
    { path: "user", select: "name email role" },
    { path: "reviewedBy", select: "name email" },
  ]);

  return request;
};

const editDraftService = async (id, body, user) => {
  const request = await findActiveRequestForUser(id, user);

  if (!request.user.equals(user._id)) {
    throw createHttpError(
      403,
      "Access denied: only the owner can edit, submit, cancel or discard this request"
    );
  }

  if (request.status !== "DRAFT") {
    throw createHttpError(409, "Only DRAFT requests can be edited");
  }

  const keys = Object.keys(body || {});
  if (keys.length === 0) {
    throw createHttpError(400, "No fields provided to update");
  }

  const allowedFields = ["loanType", "amount", "tenureMonths", "purpose"];
  const hasInvalidKey = keys.some((key) => !allowedFields.includes(key));
  if (hasInvalidKey) {
    throw createHttpError(
      400,
      "Only loanType, amount, tenureMonths and purpose can be edited"
    );
  }

  keys.forEach((key) => {
    request[key] = body[key];
  });

  await request.save();
  return request;
};

const submitDraftService = async (id, user) => {
  const request = await findActiveRequestForUser(id, user);

  if (!request.user.equals(user._id)) {
    throw createHttpError(
      403,
      "Access denied: only the owner can edit, submit, cancel or discard this request"
    );
  }

  if (request.status !== "DRAFT") {
    throw createHttpError(409, "Only DRAFT requests can be submitted");
  }

  request.status = "PENDING";
  request.submittedAt = new Date();
  await request.save();

  return request;
};

const discardDraftService = async (id, user) => {
  const request = await findActiveRequestForUser(id, user);

  if (!request.user.equals(user._id)) {
    throw createHttpError(
      403,
      "Access denied: only the owner can edit, submit, cancel or discard this request"
    );
  }

  if (request.status !== "DRAFT") {
    throw createHttpError(409, "Only DRAFT requests can be discarded");
  }

  request.isDeleted = true;
  request.deletedAt = new Date();
  await request.save();

  return request;
};

const cancelRequestService = async (id, user) => {
  const request = await findActiveRequestForUser(id, user);

  if (!request.user.equals(user._id)) {
    throw createHttpError(
      403,
      "Access denied: only the owner can edit, submit, cancel or discard this request"
    );
  }

  if (request.status !== "PENDING") {
    throw createHttpError(409, "Only PENDING requests can be cancelled");
  }

  request.status = "CANCELLED";
  await request.save();

  return request;
};

const decideRequestService = async (id, body, adminUser) => {
  const request = await findActiveRequestForUser(id, adminUser);

  if (request.status !== "PENDING") {
    throw createHttpError(
      409,
      "Only PENDING requests can be approved or rejected"
    );
  }

  const { status, remarks } = body || {};
  if (status !== "APPROVED" && status !== "REJECTED") {
    throw createHttpError(400, "Status must be APPROVED or REJECTED");
  }

  if (status === "REJECTED" && (!remarks || !String(remarks).trim())) {
    throw createHttpError(400, "Remarks are required when rejecting a request");
  }

  request.status = status;
  request.reviewedBy = adminUser._id;
  request.reviewedAt = new Date();
  if (remarks !== undefined && String(remarks).trim() !== "") {
    request.remarks = String(remarks).trim();
  }

  await request.save();
  return request;
};

module.exports = {
  createDraftService,
  getMyRequestsService,
  getAllRequestsService,
  getRequestByIdService,
  editDraftService,
  submitDraftService,
  discardDraftService,
  cancelRequestService,
  decideRequestService,
};
