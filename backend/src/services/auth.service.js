import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

export async function registerUser({ name, email, password }) {
  const existingUser = await User.exists({ email });

  if (existingUser) {
    throw ApiError.conflict('An account with this email already exists.');
  }

  // The unique index is the final guard against concurrent registrations.
  const user = await User.create({ name, email, password });

  return user;
}

export async function authenticateUser({ email, password }) {
  const user = await User.findOne({ email }).select('+password');

  // Use the same message for unknown emails and wrong passwords.
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password.');
  }

  const passwordMatches = await user.comparePassword(password);

  if (!passwordMatches) {
    throw ApiError.unauthorized('Invalid email or password.');
  }

  // Password was only selected for the comparison; never return it.
  user.password = undefined;

  return user;
}

export async function findUserById(userId) {
  const user = await User.findById(userId);

  if (!user) {
    throw ApiError.unauthorized('The account linked to this session no longer exists.');
  }

  return user;
}