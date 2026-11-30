import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { isProduction } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

/** Catch-all for unknown routes and return a consistent JSON body. */
export function notFoundHandler(req, _res, next) {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found.`));
}

/**
 * Centralized error handler. Known error types are translated to clear
 * messages and proper status codes; unexpected errors are logged.
 */
export function errorHandler(error, _req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode ?? 500;
  let message = error.message ?? 'Internal server error.';
  let details = error.details;

  if (error instanceof ZodError) {
    statusCode = 422;
    message = 'Validation failed.';
    details = error.issues.map((issue) => ({
      field: issue.path.join('.') || 'body',
      message: issue.message,
    }));
  }

  if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = 'Validation failed.';
    details = Object.values(error.errors).map((fieldError) => ({
      field: fieldError.path,
      message: fieldError.message,
    }));
  }

  if (error instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid value for ${error.path}.`;
  }

  if (error.code === 11000) {
    const [field] = Object.keys(error.keyValue ?? {});
    statusCode = 409;
    message =
      field === 'email'
        ? 'An account with this email already exists.'
        : 'A record with the same unique value already exists.';
  }

  if (error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON payload.';
  }

  // Operational 5xx errors (for example "database unavailable") are expected;
  // only log and mask genuinely unexpected failures.
  const isUnexpectedError = statusCode >= 500 && !error.isOperational;

  if (isUnexpectedError) {
    console.error('[error]', error);
    if (isProduction) {
      message = 'Internal server error.';
    }
  }

  const body = { success: false, message };

  if (details) {
    body.errors = details;
  }

  if (!isProduction && isUnexpectedError && error.stack) {
    body.stack = error.stack;
  }

  return res.status(statusCode).json(body);
}

export default errorHandler;