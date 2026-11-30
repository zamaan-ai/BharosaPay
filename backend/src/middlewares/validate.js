import { ApiError } from '../utils/ApiError.js';

/**
 * Validate `req.body` against a Zod schema and replace it with the parsed,
 * sanitized output (trimmed strings, lowercase email, etc.).
 */
export function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      }));

      return next(ApiError.unprocessableEntity('Validation failed.', details));
    }

    req.body = result.data;
    next();
  };
}

export default validate;