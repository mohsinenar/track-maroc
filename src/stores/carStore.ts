import { defineStore } from 'pinia';
import { ref } from 'vue';
import { authService } from '@/services/authService';
import { apiClient } from '@/services/apiClient';

export const useCarStore = defineStore('carStore', () => {
  const groups = ref([]);
  const loading = ref(false);
  const error = ref('');

  const fetchCars = async () => {
    loading.value = true;
    error.value = '';
    try {
      const token = await authService.getToken();
      if (!token) {
        error.value = 'Authentication required';
        loading.value = false;
        return;
      }
      const data = await apiClient.get('/get_devices', {
        params: { user_api_hash: token }
      });
      groups.value = data;
    } catch (err: any) {
      error.value = err.message || 'Failed to load cars';
    } finally {
      loading.value = false;
    }
  };

  return { groups, loading, error, fetchCars };
});
