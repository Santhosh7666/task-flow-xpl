/**
 * Validator middleware for POST /api/auth/login.
 * Runs before the auth controller — rejects malformed requests early.
 */
const validateLogin = (req, res, next) => {
  const { email, password, role } = req.body;

  if (!email || typeof email !== "string" || !email.trim()) {
    return res.status(400).json({ success: false, message: "Email is required" });
  }

  if (!password || typeof password !== "string") {
    return res.status(400).json({ success: false, message: "Password is required" });
  }

  if (!role || !["admin", "employee"].includes(role)) {
    return res.status(400).json({ success: false, message: "Role must be admin or employee" });
  }

  // Basic email format check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return res.status(400).json({ success: false, message: "Enter a valid email address" });
  }

  next();
};

module.exports = { validateLogin };
