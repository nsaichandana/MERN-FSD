
const express = require("express");

const {
  getUsers,
  getUser,
  updateUserDetails,
  removeUser,
} = require("../controller/userController");

const {
  protect,
  adminOnly,
  ownProfileOrAdmin,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, adminOnly, getUsers);
router.get("/:id", protect, ownProfileOrAdmin, getUser);
router.patch("/:id", protect, ownProfileOrAdmin, updateUserDetails);
router.delete("/:id", protect, adminOnly, removeUser);

module.exports = router;

