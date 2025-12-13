import {defineStore} from 'pinia';
import {authService} from '@/services/authService';
import {apiClient} from '@/services/apiClient';

export interface Event {
    id: number;
    user_id: number;
    device_id: number;
    geofence_id?: number;
    position_id: number;
    alert_id: number;
    type: string;
    message: string;
    address?: string;
    altitude: number;
    course?: number;
    latitude: number;
    longitude: number;
    power?: number;
    speed: number;
    time: string;
    deleted: number;
    created_at: string;
    updated_at: string;
    device_name: string;
    name: string;
    detail: string;
    device?: any;
    geofence?: any;
}

export const useEventStore = defineStore('eventStore', {
    state: () => ({
        events: [] as Event[],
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
                    this.error = 'Authentification requise';
                    this.loading = false;
                    return;
                }
                const response = await apiClient.get('/get_events', {
                    params: { user_api_hash: token }
                });
                this.events = response.items.data || [];
            } catch (err: any) {
                this.error = err.message || 'Échec du chargement des événements';
                this.events = [];
            } finally {
                this.loading = false;
            }
        }
    }
});
