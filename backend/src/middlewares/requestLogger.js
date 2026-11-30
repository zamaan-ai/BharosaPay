import { isProduction } from '../config/env.js';

/** Minimal request logging for local development only. */
export function requestLogger(req, res, next) {
  if (isProduction) return next();

  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    console.log(
      `[api] ${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs.toFixed(1)}ms`,
    );
  });

  next();
}

export default requestLogger;