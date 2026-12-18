const express = require("express");
const {
  createDraft,
  getMyRequests,
  getAllRequests,
  getRequestById,
  editDraft,
  submitDraft,
  discardDraft,
  cancelRequest,
  decideRequest,
} = require("../controller/requestController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/", authorizeRoles("USER"), createDraft);
router.get("/my", authorizeRoles("USER"), getMyRequests);
router.get("/", authorizeRoles("ADMIN"), getAllRequests);

router.get("/:id", getRequestById);
router.patch("/:id", editDraft);
router.patch("/:id/submit", submitDraft);
router.delete("/:id", discardDraft);
router.patch("/:id/cancel", cancelRequest);
router.patch("/:id/status", authorizeRoles("ADMIN"), decideRequest);

module.exports = router;
