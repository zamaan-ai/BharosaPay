/**
 * Wraps async route handlers so rejected promises reach Express's error
 * middleware. Express 5 handles this natively, but keeping the wrapper makes
 * the pattern explicit and portable.
 */
export function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

export default asyncHandler;