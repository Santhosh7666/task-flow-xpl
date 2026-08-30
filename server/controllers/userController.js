const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

/**
 * GET /api/users/employees
 * Returns all users with role "employee". Admin only.
 */
const getEmployees = asyncHandler(async (req, res) => {
  const employees = await User.find({ role: "employee" })
    .select("_id name email")
    .sort({ name: 1 });

  res.status(200).json({
    success: true,
    message: "Employees fetched successfully",
    data: employees.map((emp) => ({
      id: emp._id,
      name: emp.name,
      email: emp.email,
    })),
  });
});

module.exports = { getEmployees };
