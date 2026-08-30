const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

/**
 * Generate a signed JWT token for a user.
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

/**
 * POST /api/auth/login
 * Validates email, password, and role — returns JWT + user info on success.
 */
const login = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;

  // Find user by email
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) {
    return res.status(401).json({ success: false, message: "Invalid credentials" });
  }

  // Check that role matches what was selected on the login form
  if (user.role !== role) {
    return res.status(401).json({ success: false, message: "Invalid credentials for selected role" });
  }

  // Verify password
  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: "Invalid credentials" });
  }

  const token = generateToken(user._id);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token,
    },
  });
});

module.exports = { login };
