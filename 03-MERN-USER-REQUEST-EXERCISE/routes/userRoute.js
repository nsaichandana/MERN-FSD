const express = require("express");
const controller = require("../controller/userController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();
const admin = [protect, authorizeRoles("ADMIN")];

router.get("/", admin, controller.getAllUsers);
router.get("/:id", admin, controller.getUserById);
router.get("/:id/requests", admin, controller.getUserRequests);
router.delete("/:id", admin, controller.deleteUser);

module.exports = router;