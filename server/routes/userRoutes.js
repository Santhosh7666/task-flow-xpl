const express = require("express");
const { getEmployees } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/roleMiddleware");

const router = express.Router();

// GET /api/users/employees — Admin only
router.get("/employees", protect, requireRole("admin"), getEmployees);

module.exports = router;
