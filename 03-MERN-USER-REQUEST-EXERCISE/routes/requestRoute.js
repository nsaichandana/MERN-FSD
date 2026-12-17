const express = require("express");
const controller = require("../controller/requestController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();
const user = [protect, authorizeRoles("USER")];
const admin = [protect, authorizeRoles("ADMIN")];

router.post("/", user, controller.createRequest);
router.get("/my", user, controller.getMyRequests); // keep above /:id
router.get("/", admin, controller.getAllRequests);
router.get("/:id", protect, controller.getRequestById);
router.patch("/:id", protect, controller.updateRequest);
router.patch("/:id/cancel", protect, controller.cancelRequest);
router.patch("/:id/status", admin, controller.decideRequest);

module.exports = router;