const Task = require("../models/Task");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { sendTaskAssignedEmail, sendTaskStatusUpdatedEmail } = require("../services/emailService");

/**
 * Helper to format a populated task into the frontend-expected shape.
 */
const formatTask = (task) => ({
  id: task._id,
  title: task.title,
  description: task.description,
  assignedEmployee: task.assignedEmployee
    ? {
        id: task.assignedEmployee._id,
        name: task.assignedEmployee.name,
        email: task.assignedEmployee.email,
      }
    : null,
  priority: task.priority,
  status: task.status,
  createdAt: task.createdAt,
  updatedAt: task.updatedAt,
});

/**
 * POST /api/tasks
 * Admin creates and assigns a task to an employee.
 * Body is pre-validated by validateCreateTask middleware.
 */
const createTask = asyncHandler(async (req, res) => {
  const { title, description, assignedEmployee, priority } = req.body;

  // Verify assigned employee exists and has the correct role
  const employee = await User.findById(assignedEmployee);
  if (!employee || employee.role !== "employee") {
    return res.status(404).json({ success: false, message: "Assigned employee not found" });
  }

  const task = await Task.create({
    title: title.trim(),
    description: description.trim(),
    assignedEmployee,
    priority,
    status: "Not Started",
  });

  await task.populate("assignedEmployee", "name email");

  // Send email to employee — non-blocking, failure does not break the response
  sendTaskAssignedEmail({
    employeeName: employee.name,
    employeeEmail: employee.email,
    taskTitle: task.title,
    taskDescription: task.description,
    priority: task.priority,
    status: task.status,
  });

  res.status(201).json({
    success: true,
    message: "Task created successfully",
    data: formatTask(task),
  });
});

/**
 * GET /api/tasks
 * Admin fetches all tasks with server-side search, filter, and pagination.
 * Query params: page, limit, search, status, priority
 */
const getTasks = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
  const search = (req.query.search || "").trim();
  const statusFilter = req.query.status || "";
  const priorityFilter = req.query.priority || "";

  const filter = {};

  if (statusFilter) {
    const validStatuses = ["Not Started", "Pending / In Progress", "Completed"];
    if (validStatuses.includes(statusFilter)) filter.status = statusFilter;
  }

  if (priorityFilter) {
    const validPriorities = ["High", "Medium", "Low"];
    if (validPriorities.includes(priorityFilter)) filter.priority = priorityFilter;
  }

  // Search against title, description, or employee name/email (via lookup)
  if (search) {
    const matchingEmployees = await User.find({
      role: "employee",
      $or: [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ],
    }).select("_id");

    const employeeIds = matchingEmployees.map((e) => e._id);

    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      ...(employeeIds.length ? [{ assignedEmployee: { $in: employeeIds } }] : []),
    ];
  }

  const totalTasks = await Task.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(totalTasks / limit));
  const currentPage = Math.min(page, totalPages);
  const skip = (currentPage - 1) * limit;

  const tasks = await Task.find(filter)
    .populate("assignedEmployee", "name email")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.status(200).json({
    success: true,
    message: "Tasks fetched successfully",
    data: {
      tasks: tasks.map(formatTask),
      currentPage,
      totalPages,
      totalTasks,
    },
  });
});

/**
 * GET /api/tasks/stats
 * Returns task count statistics from MongoDB. Admin only.
 */
const getTaskStats = asyncHandler(async (req, res) => {
  const [total, notStarted, inProgress, completed] = await Promise.all([
    Task.countDocuments(),
    Task.countDocuments({ status: "Not Started" }),
    Task.countDocuments({ status: "Pending / In Progress" }),
    Task.countDocuments({ status: "Completed" }),
  ]);

  res.status(200).json({
    success: true,
    message: "Stats fetched successfully",
    data: { total, notStarted, inProgress, completed },
  });
});

/**
 * GET /api/tasks/my-tasks
 * Returns ONLY tasks assigned to the logged-in employee.
 * Identity is derived from the verified JWT — never from client input.
 */
const getMyTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ assignedEmployee: req.user._id })
    .populate("assignedEmployee", "name email")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    message: "My tasks fetched successfully",
    data: tasks.map(formatTask),
  });
});

/**
 * PATCH /api/tasks/:id/status
 * Employee updates task status. Backend verifies task ownership before allowing the update.
 * Status is pre-validated by validateUpdateStatus middleware.
 */
const updateTaskStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const task = await Task.findById(id).populate("assignedEmployee", "name email");
  if (!task) {
    return res.status(404).json({ success: false, message: "Task not found" });
  }

  // SECURITY: Verify this task belongs to the logged-in employee
  if (task.assignedEmployee._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: "You are not authorized to update this task" });
  }

  const previousStatus = task.status;
  task.status = status;
  await task.save();

  // Notify admin of the status change — non-blocking
  sendTaskStatusUpdatedEmail({
    employeeName: req.user.name,
    employeeEmail: req.user.email,
    taskTitle: task.title,
    previousStatus,
    newStatus: status,
  });

  res.status(200).json({
    success: true,
    message: "Task status updated successfully",
    data: formatTask(task),
  });
});

/**
 * GET /api/tasks/:id
 * Get a single task by ID. Admin only.
 */
const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).populate("assignedEmployee", "name email");
  if (!task) {
    return res.status(404).json({ success: false, message: "Task not found" });
  }
  res.status(200).json({ success: true, data: formatTask(task) });
});

module.exports = { createTask, getTasks, getTaskStats, getMyTasks, updateTaskStatus, getTaskById };
