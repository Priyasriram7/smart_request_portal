import { create } from 'zustand';
import { getStaffAnalytics } from '../api/staffAnalytics';

const useStaffAnalyticsStore = create((set) => ({
  analyticsData: null,
  filter: 'monthly',
  loading: false,
  error: null,
  
  setFilter: (newFilter) => set({ filter: newFilter }),

  fetchAnalytics: async (filterToUse) => {
    set({ loading: true, error: null });
    try {
      const data = await getStaffAnalytics(filterToUse);
      set({ analyticsData: data, loading: false });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to fetch analytics', loading: false });
    }
  }
}));

export default useStaffAnalyticsStore;
