import {defineStore} from 'pinia';
import {authService} from '@/services/authService';
import {apiClient} from '@/services/apiClient';

export const useCarStore = defineStore('carStore', {
    state: () => ({
        groups: [],
        loading: false,
        error: ''
    }),

    getters: {
        // Add getters if needed
    },

    actions: {
        async fetchCars() {
            this.loading = true;
            this.error = '';

            try {
                const token = await authService.getToken();
                if (!token) {
                    this.error = 'Authentication required';
                    this.loading = false;
                    return;
                }

                const response = await apiClient.get('/get_devices', {
                    params: {user_api_hash: token}
                });

                console.log('API Response:', response);

                if (response && typeof response === 'object') {
                    // Check if response is already an array
                    if (Array.isArray(response)) {
                        this.groups = response;
                    }
                    // Check if it's an object with a data property containing our array
                    else if (response.data && Array.isArray(response.data)) {
                        this.groups = response.data;
                    }
                    // Handle other potential response formats
                    else {
                        console.error('Unexpected API response format:', response);
                        this.groups = [];
                    }
                } else {
                    console.error('Invalid API response:', response);
                    this.groups = [];
                }
            } catch (err: any) {
                console.error('Error fetching cars:', err);
                this.error = err.message || 'Failed to load cars';
                this.groups = [];
            } finally {
                this.loading = false;
            }
        }
    }
});
