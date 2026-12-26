/**
 * Wraps an async express handler so rejected promises are forwarded
 * to next(err) instead of crashing the process / needing try-catch
 * in every controller.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
