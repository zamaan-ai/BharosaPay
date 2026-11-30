import api from './api.js';

export async function fetchExample() {
  const { data } = await api.get('/v1/example');

  return data.data;
}

/** Requires an active session; returns 401 otherwise. */
export async function fetchProtectedExample() {
  const { data } = await api.get('/v1/example/protected');

  return data.data;
}