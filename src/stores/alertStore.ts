import {defineStore} from 'pinia';
import {authService} from '@/services/authService';
import {apiClient} from '@/services/apiClient';

// Helper function to decode HTML entities and extract error message
const getErrorMessage = (error: any, defaultMessage: string): string => {
  let errorMessage = defaultMessage;
  
  if (error?.message) {
    errorMessage = error.message;
  } else if (error?.data?.message) {
    errorMessage = error.data.message;
  } else if (error?.response?.data?.message) {
    errorMessage = error.response.data.message;
  }
  
  // Decode HTML entities
  return errorMessage
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
};

export interface Alert {
  id: number;
  user_id: number;
  active: number;
  name: string;
  type?: string;
  email?: string;
  mobile_phone?: string;
  overspeed_speed?: string;
  overspeed_distance?: string;
  ac_alarm?: string;
  // Duration-based alert properties
  time_duration?: number;
  stop_duration?: number;
  offline_duration?: number;
  move_duration?: number;
  min_parking_duration?: number;
  idle_duration?: number;
  ignition_duration?: number;
  created_at: string;
  updated_at: string;
  devices?: number[];
  drivers?: any[];
  geofences?: number[];
  events_custom?: any[];
}

export const useAlertStore = defineStore('alertStore', {
    state: () => ({
        alerts: [] as Alert[],
        loading: false,
        error: ''
    }),

    getters: {
        activeAlerts: (state) => state.alerts.filter(alert => alert.active === 1),
        alertsByType: (state) => {
            return (type: string) => state.alerts.filter(alert => alert.type === type);
        }
    },

    actions: {
        async fetchAlerts() {
            this.loading = true;
            this.error = '';

            try {
                const token = await authService.getToken();
                if (!token) {
                    this.error = 'Authentification requise';
                    this.loading = false;
                    return;
                }

                const response = await apiClient.get('/get_alerts', {
                    params: {user_api_hash: token}
                });

                if (response && response.status === 1 && response.items && response.items.alerts) {
                    this.alerts = response.items.alerts;
                } else if (response && response.status === 0) {
                    // API returned an error status
                    this.error = getErrorMessage(response, 'Échec du chargement des alertes');
                    this.alerts = [];
                } else {
                    this.alerts = [];
                }
            } catch (err: any) {
                this.error = getErrorMessage(err, 'Échec du chargement des alertes');
                this.alerts = [];
            } finally {
                this.loading = false;
            }
        },

        async toggleAlert(alertId: number) {
            const alert = this.alerts.find(a => a.id === alertId);
            if (!alert) return;

            const originalStatus = alert.active;
            const newStatus = originalStatus === 1 ? 0 : 1;

            try {
                const token = await authService.getToken();
                if (!token) {
                    this.error = 'Authentification requise';
                    return;
                }

                // Optimistically update the UI
                alert.active = newStatus;

                // Call API to update on server
                const response = await apiClient.get('/change_active_alert', {
                    params: {
                        user_api_hash: token,
                        id: alertId,
                        active: newStatus === 1
                    }
                });

                // Check if the API response indicates an error
                if (response && response.status === 0) {
                    // API returned an error status, revert the change
                    alert.active = originalStatus;
                    this.error = getErrorMessage(response, 'Échec de la mise à jour du statut de l\'alerte');
                    return;
                }

            } catch (err: any) {
                // Revert the change if API call failed
                alert.active = originalStatus;
                this.error = getErrorMessage(err, 'Échec de la mise à jour du statut de l\'alerte');
            }
        }
    }
});