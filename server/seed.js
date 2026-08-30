require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Task = require("./models/Task");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/xplore_task_management";

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB for seeding");

    // ─── Seed Users ───────────────────────────────────────────────────────────
    const usersData = [
      { name: "Admin User", email: "admin@example.com", password: "Admin@123", role: "admin" },
      { name: "Ava Rodriguez", email: "ava@example.com", password: "Employee@123", role: "employee" },
      { name: "Noah Williams", email: "noah@example.com", password: "Employee@123", role: "employee" },
      { name: "Mia Chen", email: "mia@example.com", password: "Employee@123", role: "employee" },
    ];

    const createdUsers = {};

    for (const userData of usersData) {
      const existing = await User.findOne({ email: userData.email });
      if (existing) {
        console.log(`⏩ User already exists: ${userData.email}`);
        createdUsers[userData.email] = existing;
      } else {
        const user = await User.create(userData);
        createdUsers[userData.email] = user;
        console.log(`✅ Created user: ${userData.name} (${userData.role})`);
      }
    }

    // ─── Seed Tasks ───────────────────────────────────────────────────────────
    const ava = createdUsers["ava@example.com"];
    const noah = createdUsers["noah@example.com"];
    const mia = createdUsers["mia@example.com"];

    const tasksData = [
      {
        title: "Refresh onboarding checklist",
        description: "Audit the new hire checklist and bring the documentation in line with the latest process.",
        assignedEmployee: ava._id,
        priority: "High",
        status: "Pending / In Progress",
      },
      {
        title: "Prepare Q3 customer report",
        description: "Compile retention and satisfaction highlights for the quarterly customer review.",
        assignedEmployee: noah._id,
        priority: "Medium",
        status: "Not Started",
      },
      {
        title: "QA mobile navigation",
        description: "Check the responsive navigation states across the current mobile breakpoints.",
        assignedEmployee: mia._id,
        priority: "Low",
        status: "Completed",
      },
      {
        title: "Map customer feedback themes",
        description: "Group the latest interview notes into actionable themes for the product team.",
        assignedEmployee: ava._id,
        priority: "Medium",
        status: "Pending / In Progress",
      },
      {
        title: "Archive old project files",
        description: "Move completed project artifacts into the approved archive and verify permissions.",
        assignedEmployee: noah._id,
        priority: "Low",
        status: "Not Started",
      },
      {
        title: "Update release notes",
        description: "Write the customer-facing release notes for the next version of the workspace.",
        assignedEmployee: mia._id,
        priority: "High",
        status: "Completed",
      },
    ];

    const existingTaskCount = await Task.countDocuments();
    if (existingTaskCount > 0) {
      console.log(`⏩ Tasks already exist (${existingTaskCount} found) — skipping task seed`);
    } else {
      for (const taskData of tasksData) {
        await Task.create(taskData);
        console.log(`✅ Created task: "${taskData.title}"`);
      }
    }

    console.log("\n🎉 Seed complete!");
    console.log("─────────────────────────────────────────────");
    console.log("DEMO CREDENTIALS (development only):");
    console.log("  Admin:    admin@example.com  /  Admin@123");
    console.log("  Employee: ava@example.com    /  Employee@123");
    console.log("  Employee: noah@example.com   /  Employee@123");
    console.log("  Employee: mia@example.com    /  Employee@123");
    console.log("─────────────────────────────────────────────\n");

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed error:", error.message);
    process.exit(1);
  }
};

seed();
