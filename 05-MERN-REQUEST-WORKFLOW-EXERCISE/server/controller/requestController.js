const {
  createDraftService,
  getMyRequestsService,
  getAllRequestsService,
  getRequestByIdService,
  editDraftService,
  submitDraftService,
  discardDraftService,
  cancelRequestService,
  decideRequestService,
} = require("../service/requestServices");

const createDraft = async (req, res, next) => {
  try {
    const draft = await createDraftService(req.body, req.user._id);
    res.status(201).json({
      success: true,
      message: "Draft created successfully",
      data: draft,
    });
  } catch (error) {
    next(error);
  }
};

const getMyRequests = async (req, res, next) => {
  try {
    const requests = await getMyRequestsService(req.user._id);
    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

const getAllRequests = async (req, res, next) => {
  try {
    const requests = await getAllRequestsService();
    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

const getRequestById = async (req, res, next) => {
  try {
    const request = await getRequestByIdService(req.params.id, req.user);
    res.status(200).json({
      success: true,
      message: "Request fetched successfully",
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

const editDraft = async (req, res, next) => {
  try {
    const updated = await editDraftService(req.params.id, req.body, req.user);
    res.status(200).json({
      success: true,
      message: "Draft updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

const submitDraft = async (req, res, next) => {
  try {
    const submitted = await submitDraftService(req.params.id, req.user);
    res.status(200).json({
      success: true,
      message: "Request submitted successfully",
      data: submitted,
    });
  } catch (error) {
    next(error);
  }
};

const discardDraft = async (req, res, next) => {
  try {
    const discarded = await discardDraftService(req.params.id, req.user);
    res.status(200).json({
      success: true,
      message: "Draft discarded successfully",
      data: discarded,
    });
  } catch (error) {
    next(error);
  }
};

const cancelRequest = async (req, res, next) => {
  try {
    const cancelled = await cancelRequestService(req.params.id, req.user);
    res.status(200).json({
      success: true,
      message: "Request cancelled successfully",
      data: cancelled,
    });
  } catch (error) {
    next(error);
  }
};

const decideRequest = async (req, res, next) => {
  try {
    const decided = await decideRequestService(
      req.params.id,
      req.body,
      req.user
    );
    const message =
      decided.status === "APPROVED"
        ? "Request approved successfully"
        : "Request rejected successfully";

    res.status(200).json({
      success: true,
      message,
      data: decided,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createDraft,
  getMyRequests,
  getAllRequests,
  getRequestById,
  editDraft,
  submitDraft,
  discardDraft,
  cancelRequest,
  decideRequest,
};
