import 'dotenv/config';
import crypto from 'node:crypto';
import { z } from 'zod';

/**
 * Validate environment variables once, at startup, so misconfiguration is
 * reported immediately with a clear message instead of failing later.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z
    .string()
    .trim()
    .min(1, 'MONGODB_URI cannot be empty.')
    .default('mongodb://127.0.0.1:27017/fullstack_starter'),
  JWT_SECRET: z
    .string()
    .trim()
    .min(16, 'JWT_SECRET must be at least 16 characters long.')
    .optional(),
  CLIENT_URL: z.string().trim().min(1).default('http://localhost:5173'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('[env] Invalid environment configuration:');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.') || 'env'}: ${issue.message}`);
  }
  process.exit(1);
}

const isProduction = parsed.data.NODE_ENV === 'production';
let jwtSecret = parsed.data.JWT_SECRET;

if (!jwtSecret) {
  if (isProduction) {
    console.error('[env] JWT_SECRET is required in production. Add it to backend/.env.');
    process.exit(1);
  }

  // Keep local development friction-free without ever shipping a hardcoded secret.
  jwtSecret = crypto.randomBytes(48).toString('hex');
  console.warn(
    '[env] JWT_SECRET is not set. Using a temporary development secret; sessions reset on restart.',
  );
} else if (isProduction && jwtSecret.length < 32) {
  console.error('[env] JWT_SECRET must be at least 32 characters long in production.');
  process.exit(1);
}

/** Frozen, validated application configuration. */
export const env = Object.freeze({
  ...parsed.data,
  JWT_SECRET: jwtSecret,
});

/** Allowed browser origins for CORS. Supports a comma-separated CLIENT_URL. */
export const allowedOrigins = parsed.data.CLIENT_URL.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export { isProduction };
export default env;