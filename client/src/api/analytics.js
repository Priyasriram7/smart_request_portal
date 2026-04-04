import api from './axiosInstance';

export const getAnalytics = async (filter) => {
  const response = await api.get(`/analytics?filter=${filter}`);
  return response.data;
};
