const VALID_PRIORITIES = ["High", "Medium", "Low"];
const VALID_STATUSES = ["Not Started", "Pending / In Progress", "Completed"];

/**
 * Validator middleware for POST /api/tasks (create task).
 * Ensures required fields are present and enums are valid before hitting the controller.
 */
const validateCreateTask = (req, res, next) => {
  const { title, description, assignedEmployee, priority } = req.body;

  if (!title || typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ success: false, message: "Task title is required" });
  }

  if (title.trim().length > 120) {
    return res.status(400).json({ success: false, message: "Task title must be under 120 characters" });
  }

  if (!description || typeof description !== "string" || !description.trim()) {
    return res.status(400).json({ success: false, message: "Description is required" });
  }

  if (description.trim().length > 1000) {
    return res.status(400).json({ success: false, message: "Description must be under 1,000 characters" });
  }

  if (!assignedEmployee || typeof assignedEmployee !== "string" || !assignedEmployee.trim()) {
    return res.status(400).json({ success: false, message: "Assigned employee is required" });
  }

  if (!priority || !VALID_PRIORITIES.includes(priority)) {
    return res.status(400).json({ success: false, message: `Priority must be one of: ${VALID_PRIORITIES.join(", ")}` });
  }

  next();
};

/**
 * Validator middleware for PATCH /api/tasks/:id/status.
 * Ensures the status value is one of the allowed enum values.
 */
const validateUpdateStatus = (req, res, next) => {
  const { status } = req.body;

  if (!status || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Status must be one of: ${VALID_STATUSES.join(", ")}`,
    });
  }

  next();
};

module.exports = { validateCreateTask, validateUpdateStatus };
