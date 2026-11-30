import api from './api.js';

export async function registerAccount({ name, email, password }) {
  const { data } = await api.post('/v1/auth/register', {
    name,
    email,
    password,
  });

  return data.data.user;
}

export async function loginAccount({ email, password }) {
  const { data } = await api.post('/v1/auth/login', { email, password });

  return data.data.user;
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/v1/auth/me');

  return data.data.user;
}

export async function logoutAccount() {
  await api.post('/v1/auth/logout');
}