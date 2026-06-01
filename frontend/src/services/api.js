import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || '';

const api = axios.create({
  baseURL: `${API_BASE}/api`,
  timeout: 10000,
});

// Attach token to admin requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Admin API
export const adminAPI = {
  login: (credentials) => api.post('/admin/login', credentials),
  getCandidates: () => api.get('/admin/candidates'),
  addCandidate: (data) => api.post('/admin/candidates', data),
  deleteCandidate: (id) => api.delete(`/admin/candidates/${id}`),
  startVoting: (data) => api.post('/admin/session/start', data),
  stopVoting: () => api.post('/admin/session/stop'),
  revealResults: () => api.post('/admin/session/reveal'),
  resetVotes: () => api.post('/admin/reset'),
  getStats: () => api.get('/admin/stats'),
};

// User voting API
export const votingAPI = {
  getStatus: () => api.get('/vote/status'),
  castVote: (data) => api.post('/vote/cast', data),
  checkVoted: (deviceId) => api.get(`/vote/check/${deviceId}`),
};

export default api;
