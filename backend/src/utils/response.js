/**
 * Standard success envelope used by every API endpoint.
 *
 * {
 *   success: true,
 *   message: "Human readable message",
 *   data: { ... }
 * }
 */
export function sendSuccess(res, statusCode, message, data = null) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export default sendSuccess;