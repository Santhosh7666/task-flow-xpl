const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      maxlength: [120, "Title cannot exceed 120 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    assignedEmployee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Assigned employee is required"],
    },
    priority: {
      type: String,
      enum: ["High", "Medium", "Low"],
      required: [true, "Priority is required"],
      default: "Medium",
    },
    status: {
      type: String,
      enum: ["Not Started", "Pending / In Progress", "Completed"],
      default: "Not Started",
    },
  },
  { timestamps: true }
);

// Compound index — optimises getMyTasks (filter by employee, sort by date)
taskSchema.index({ assignedEmployee: 1, createdAt: -1 });

// Single-field indexes — optimises status/priority filters in getTasks and stats queries
taskSchema.index({ status: 1 });
taskSchema.index({ priority: 1 });

// Text index — enables full-text search on title and description
taskSchema.index({ title: "text", description: "text" });

module.exports = mongoose.model("Task", taskSchema);
