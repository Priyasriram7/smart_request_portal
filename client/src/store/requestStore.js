import { create } from 'zustand';
import api from '../api/axiosInstance';

const useRequestStore = create((set) => ({
  requests: [],
  selectedRequest: null,
  loading: false,
  error: null,
  
  fetchRequests: async (role) => {
    set({ loading: true, error: null });
    try {
      const endpoint = role === 'staff' ? '/staff/requests' : '/student/requests';
      const response = await api.get(endpoint);
      set({ requests: response.data, loading: false });
    } catch (err) {
      set({ error: err.response?.data?.message || err.message, loading: false });
    }
  },

  fetchRequestById: async (id, role) => {
    set({ loading: true, error: null });
    try {
      const endpoint = role === 'staff' ? `/staff/requests/${id}` : `/student/requests/${id}`;
      const response = await api.get(endpoint);
      set({ selectedRequest: response.data, loading: false });
    } catch (err) {
      set({ error: err.response?.data?.message || err.message, loading: false });
    }
  },

  clearSelectedRequest: () => set({ selectedRequest: null })
}));

export default useRequestStore;
