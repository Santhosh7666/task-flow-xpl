/**
 * Middleware factory for Role-Based Access Control.
 * Usage: requireRole("admin") or requireRole("employee")
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Not authorized" });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. This route requires role: ${roles.join(" or ")}`,
      });
    }
    next();
  };
};

module.exports = { requireRole };
