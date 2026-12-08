import api from './api';

export async function registerUser(userData) {
  const response = await api.post('/auth/register', userData);
  return response.data;
}

export async function loginUser(credentials) {
  const response = await api.post('/auth/login', credentials);
  return response.data;
}

export async function getUserProfile() {
  const response = await api.get('/users/profile');
  return response.data;
}

export async function updateUserSettings(settings) {
  const response = await api.put('/users/settings', settings);
  return response.data;
}

export async function requestHint(fen) {
  const response = await api.post('/users/use-hint', { fen });
  return response.data;
}
