// src/services/adminApi.js
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

function getAuthHeaders(token) {
  return { Authorization: `Bearer ${token}` };
}

export const adminApi = {
  // USERS
  listUsers: (token) =>
    axios.get(`${API_BASE}/api/admin-panel/users/`, { headers: getAuthHeaders(token) }),

  toggleUser: (userId, token) =>
    axios.patch(`${API_BASE}/api/admin-panel/users/${userId}/toggle/`, {}, { headers: getAuthHeaders(token) }),

  deleteUser: (userId, token) =>
    axios.delete(`${API_BASE}/api/admin-panel/users/${userId}/delete/`, { headers: getAuthHeaders(token) }),

  changeRole: (userId, role, token) =>
    axios.patch(`${API_BASE}/api/admin-panel/users/${userId}/role/`, { role }, { headers: getAuthHeaders(token) }),

  // STATS






  getStats: (token, timeRange = 'week') =>
    axios.get(`${API_BASE}/api/admin-panel/stats/`, {
      params: { range: timeRange },
      headers: getAuthHeaders(token)
    }),


  // JOBS (CSV)
  listJobs: ({ page=1, limit=10, keyword="", sector="" } = {}, token) =>
    axios.get(`${API_BASE}/api/admin-panel/jobs/`, {
      params: { page, limit, keyword, sector },
      headers: getAuthHeaders(token)
    }),

  createJob: (jobData, token) =>
    axios.post(`${API_BASE}/api/admin-panel/jobs/`, jobData, { headers: getAuthHeaders(token) }),

  getJob: (jobId, token) =>
    axios.get(`${API_BASE}/api/admin-panel/jobs/${jobId}/`, { headers: getAuthHeaders(token) }),

  updateJob: (jobId, data, token) =>
    axios.put(`${API_BASE}/api/admin-panel/jobs/${jobId}/`, data, { headers: getAuthHeaders(token) }),

  deleteJob: (jobId, token) =>
    axios.delete(`${API_BASE}/api/admin-panel/jobs/${jobId}/`, { headers: getAuthHeaders(token) }),
};
