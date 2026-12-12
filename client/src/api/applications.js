import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

export const getApplications = (params) =>
  api.get('/applications', { params }).then((res) => res.data);

export const getStats = () => api.get('/applications/stats').then((res) => res.data);

export const createApplication = (data) =>
  api.post('/applications', data).then((res) => res.data);

export const updateApplication = (id, data) =>
  api.put(`/applications/${id}`, data).then((res) => res.data);

export const updateStatus = (id, status) =>
  api.patch(`/applications/${id}/status`, { status }).then((res) => res.data);

export const deleteApplication = (id) =>
  api.delete(`/applications/${id}`).then((res) => res.data);

// Turns an API error into a readable message
export const getErrorMessage = (err) => {
  const data = err.response?.data;
  if (data?.errors?.length) return data.errors.join(', ');
  return data?.message || 'Could not reach the server. Is it running?';
};