import axios from 'axios';

const defaultHost = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || `http://${defaultHost}:5055/api`
).replace(/\/+$/, '');

export const AUTH_UNAUTHORIZED_EVENT = 'auth:unauthorized';

/**
 * Central Axios instance. Every request in the app should go through this
 * client so authentication and error handling stay consistent.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizeApiError(error)),
);

/**
 * Convert Axios errors into a predictable `Error` shape:
 * { message, status, details, isNetworkError }
 */
function normalizeApiError(error) {
  const response = error.response;
  let message;

  if (response) {
    message =
      response.data?.message ||
      `The server responded with status ${response.status}.`;
  } else if (error.code === 'ECONNABORTED') {
    message = 'The request timed out. Is the API server running?';
  } else {
    message = `Cannot reach the API at ${API_BASE_URL}. Make sure the backend is running.`;
  }

  const normalizedError = new Error(message);
  normalizedError.status = response?.status;
  normalizedError.details = response?.data?.errors ?? [];
  normalizedError.isNetworkError = !response;
  normalizedError.cause = error;

  // Let the AuthProvider clear a session that the API no longer accepts.
  if (response?.status === 401 && shouldNotifyUnauthorized(error.config?.url)) {
    window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
  }

  return normalizedError;
}

function shouldNotifyUnauthorized(url = '') {
  return (
    !url.includes('/auth/login') &&
    !url.includes('/auth/register') &&
    !url.includes('/auth/me')
  );
}

export default api;