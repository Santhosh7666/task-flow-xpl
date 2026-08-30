/**
 * Wraps an async Express handler and forwards any thrown error to `next()`.
 * Eliminates the need for try/catch in every controller function.
 *
 * Usage:
 *   const getUsers = asyncHandler(async (req, res) => { ... });
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
