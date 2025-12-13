<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button></ion-menu-button>
        </ion-buttons>
        <ion-title size="small">Configuration des alertes</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="openAlertSettings(null)" :disabled="alertStore.loading">
            <ion-icon :icon="addOutline"></ion-icon>
          </ion-button>
          <ion-button @click="refreshAlerts" :disabled="alertStore.loading">
            <ion-icon :icon="refreshOutline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    
    <ion-content :fullscreen="true">
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh($event)">
        <ion-refresher-content
            pulling-icon="chevron-down-circle-outline"
            pulling-text="Tirez pour actualiser"
            refreshing-spinner="crescent"
            refreshing-text="Actualisation...">
        </ion-refresher-content>
      </ion-refresher>

      <!-- Loading spinner -->
      <div v-if="alertStore.loading" class="loading-container">
        <ion-spinner name="crescent"></ion-spinner>
        <p>Chargement des alertes...</p>
      </div>

      <!-- Error message -->
      <div v-else-if="alertStore.error" class="error-container">
        <ion-icon :icon="alertCircleOutline" color="warning" size="large"></ion-icon>
        <p>{{ alertStore.error }}</p>
        <ion-button @click="refreshAlerts" fill="outline" color="warning">
          Réessayer
        </ion-button>
      </div>

      <!-- Alerts list -->
      <ion-list v-else lines="full">
        <ion-item v-for="alert in alertStore.alerts" :key="alert.id">
          <ion-icon
            :icon="notificationsOutline"
            slot="start"
            color="primary"
          ></ion-icon>
          <ion-label @click="openAlertSettings(alert)" class="clickable-label">
            <h2>{{ alert.name }}</h2>
          </ion-label>
          <ion-button 
            @click="deleteAlert(alert)" 
            fill="clear" 
            color="danger" 
            slot="end"
            :disabled="alertStore.loading"
          >
            <ion-icon :icon="trashOutline" slot="icon-only"></ion-icon>
          </ion-button>
          <ion-button 
            @click="openAlertSettings(alert)" 
            fill="clear" 
            color="medium" 
            slot="end"
          >
            <ion-icon :icon="settingsOutline" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-item>

        <!-- No alerts message -->
        <div v-if="alertStore.alerts.length === 0" class="no-data-container">
          <ion-icon :icon="notificationsOffOutline" color="medium" size="large"></ion-icon>
          <p>Aucune alerte configurée.</p>
        </div>
      </ion-list>

      <!-- Alert Settings Modal -->
      <AlertSettingsModal
          :is-open="isModalOpen"
          :alert="selectedAlert"
          @close="closeAlertSettings"
      />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar
} from '@ionic/vue';
import { 
  alertCircleOutline, 
  chatbubbleOutline, 
  mailOutline, 
  notificationsOffOutline, 
  notificationsOutline,
  refreshOutline,
  settingsOutline,
  trashOutline
} from 'ionicons/icons';
import { addOutline } from 'ionicons/icons';
import { useAlertStore, type Alert } from '@/stores/alertStore';
import AlertSettingsModal from '@/components/AlertSettingsModal.vue';
import { apiClient } from '@/services/apiClient';
import { authService } from '@/services/authService';
import { useCarStore } from '@/stores/carStore';

const alertStore = useAlertStore();
const carStore = useCarStore();

// Modal state
const isModalOpen = ref(false);
const selectedAlert = ref<Alert | null>(null);

// Alert type labels mapping
const alertTypeLabels: { [key: string]: string } = {
  'overspeed': 'Excès de vitesse',
  'geofence_enter': 'Entrée géofence',
  'geofence_exit': 'Sortie géofence',
  'offline': 'Hors ligne',
  'online': 'En ligne',
  'stop_duration': 'Arrêt prolongé',
  'move_duration': 'Mouvement prolongé',
  'idle_duration': 'Ralenti prolongé',
  'ignition_on': 'Démarrage véhicule',
  'ignition_off': 'Contact coupé',
  'fuel_drop': 'Chute de carburant',
  'maintenance': 'Maintenance',
  'custom': 'Personnalisée'
};

const getAlertTypeLabel = (type: string): string => {
  return alertTypeLabels[type] || type;
};

// Modal functions
const openAlertSettings = (alert: Alert | null = null) => {
  selectedAlert.value = alert;
  isModalOpen.value = true;
};

const closeAlertSettings = () => {
  isModalOpen.value = false;
  selectedAlert.value = null;
  // Refresh alerts list to reflect any changes (edit)
  alertStore.fetchAlerts();
};

// Map device IDs to friendly labels using carStore
const getDeviceLabels = (devices: number[] | undefined) => {
  if (!devices || devices.length === 0) return [];
  const flattened = (carStore.groups?.flatMap((g: any) => g.items || []) || []).map((c: any) => ({...c, id: Number(c.id)}));
  return devices.map((d: any) => {
    const id = typeof d === 'object' ? (d.id ?? d.device_id ?? (d.pivot && d.pivot.device_id)) : d;
    const car = flattened.find(c => c.id === Number(id));
    if (car) return `${car.name}${car.plate_number ? ' (' + car.plate_number + ')' : ''}`;
    return `ID: ${id}`;
  });
};

const refreshAlerts = async () => {
  await alertStore.fetchAlerts();
};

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

// Delete alert function
const deleteAlert = async (alert: Alert) => {
  // Show confirmation dialog
  const confirmed = confirm(`Êtes-vous sûr de vouloir supprimer l'alerte "${alert.name}" ?`);
  if (!confirmed) return;
  
  try {
    const token = await authService.getToken();
    if (!token) {
      throw new Error('Authentification requise');
    }

    // Call destroy alert API
    const response = await apiClient.get('/destroy_alert', {
      params: {
        user_api_hash: token,
        alert_id: alert.id
      }
    });
    
    // Check if the API response indicates success
    if (response && response.status === 0) {
      // API returned an error status
      const errorMessage = getErrorMessage(response, 'Échec de la suppression de l\'alerte. Veuillez réessayer.');
      window.alert(errorMessage);
      return;
    }
    
    // Refresh alerts list to reflect the deletion
    await alertStore.fetchAlerts();
    
  } catch (error: any) {
    console.error('Échec de la suppression de l\'alerte:', error);
    const errorMessage = getErrorMessage(error, 'Échec de la suppression de l\'alerte. Veuillez réessayer.');
    window.alert(errorMessage);
  }
};

// Handle pull-to-refresh
const handleRefresh = async (event: any) => {
  await alertStore.fetchAlerts();
  event.target.complete();
};

onMounted(() => {
  alertStore.fetchAlerts();
  if (!carStore.groups?.length) carStore.fetchCars();
});
</script>

<style scoped>
.alert-detail {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 0.8em;
  color: #444;
}

.notification-indicators {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  gap: 12px;
}

.loading-container p {
  color: var(--ion-color-medium);
  margin: 0;
  font-size: 0.9em;
}

.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  gap: 12px;
  text-align: center;
}

.no-data-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  gap: 12px;
  text-align: center;
}

.clickable-label {
  cursor: pointer;
}
</style>
