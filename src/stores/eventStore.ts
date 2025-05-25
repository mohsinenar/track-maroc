import {defineStore} from 'pinia';
import {authService} from '@/services/authService';
import {apiClient} from '@/services/apiClient';

export const useEventStore = defineStore('eventStore', {
    state: () => ({
        events: [],
        loading: false,
        error: ''
    }),
    actions: {
        async fetchEvents() {
            this.loading = true;
            this.error = '';
            try {
                const token = await authService.getToken();
                if (!token) {
                    this.error = 'Authentication required';
                    this.loading = false;
                    return;
                }
                const response = await apiClient.get('/get_events', {
                    params: { user_api_hash: token }
                });
                if (response && typeof response === 'object') {
                    if (Array.isArray(response)) {
                        this.events = response;
                    } else if (response.data && Array.isArray(response.data)) {
                        this.events = response.data;
                    } else {
                        this.events = [];
                    }
                } else {
                    this.events = [];
                }
            } catch (err) {
                this.error = err.message || 'Failed to load events';
                this.events = [];
            } finally {
                this.loading = false;
            }
        }
    }
});
