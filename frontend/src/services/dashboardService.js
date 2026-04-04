import api from './api';
export const getDashboardStats = () => api.get('/dashboard');
export const getUsersList = () => api.get('/dashboard/users');
