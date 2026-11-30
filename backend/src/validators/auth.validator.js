import { z } from 'zod';

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'Email is required.')
  .pipe(z.email('Please provide a valid email address.'));

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long.')
  // bcrypt only considers the first 72 bytes, so reject longer values.
  .max(72, 'Password cannot exceed 72 characters.');

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters long.')
    .max(60, 'Name cannot exceed 60 characters.'),
  email: emailSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required.'),
});