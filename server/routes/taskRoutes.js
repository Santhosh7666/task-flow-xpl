const express = require("express");
const {
  createTask,
  getTasks,
  getTaskStats,
  getMyTasks,
  updateTaskStatus,
  getTaskById,
} = require("../controllers/taskController");
const { protect } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/roleMiddleware");
const { validateCreateTask, validateUpdateStatus } = require("../validators/taskValidator");

const router = express.Router();

// IMPORTANT: Specific routes must be defined BEFORE /:id param routes

// GET /api/tasks/stats — Admin only: task count statistics
router.get("/stats", protect, requireRole("admin"), getTaskStats);

// GET /api/tasks/my-tasks — Employee only: tasks assigned to the logged-in employee
router.get("/my-tasks", protect, requireRole("employee"), getMyTasks);

// GET /api/tasks — Admin only: all tasks with search, filter, and pagination
router.get("/", protect, requireRole("admin"), getTasks);

// POST /api/tasks — Admin only: create and assign a task
router.post("/", protect, requireRole("admin"), validateCreateTask, createTask);

// GET /api/tasks/:id — Admin only: get a single task by ID
router.get("/:id", protect, requireRole("admin"), getTaskById);

// PATCH /api/tasks/:id/status — Employee only: update status (ownership verified in controller)
router.patch("/:id/status", protect, requireRole("employee"), validateUpdateStatus, updateTaskStatus);

module.exports = router;
