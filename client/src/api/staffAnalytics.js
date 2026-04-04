import api from './axiosInstance';

export const getStaffAnalytics = async (filter) => {
  const response = await api.get(`/staff/analytics?filter=${filter}`);
  return response.data;
};
