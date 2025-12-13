import {defineStore} from 'pinia';
import {authService} from '@/services/authService';
import {apiClient} from '@/services/apiClient';

export const useCarStore = defineStore('carStore', {
    state: () => ({
        groups: [],
        loading: false,
        error: ''
        ,fetched: false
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
                    this.error = 'Authentification requise';
                    this.loading = false;
                    return;
                }

                const response = await apiClient.get('/get_devices', {
                    params: {user_api_hash: token}
                });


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
                        this.groups = [];
                    }
                } else {
                    this.groups = [];
                }
            } catch (err: any) {
                this.error = err.message || 'Échec du chargement des véhicules';
                this.groups = [];
            } finally {
                this.loading = false;
                this.fetched = true;
            }
        }
    }
});
