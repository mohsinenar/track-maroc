<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button></ion-menu-button>
        </ion-buttons>
        <ion-title size="small">Configuration des alertes</ion-title>
        <ion-buttons slot="end">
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
        <ion-item
            v-for="alert in alertStore.alerts"
            :key="alert.id"
            @click="openAlertSettings(alert)"
        >
          <ion-icon
            :icon="notificationsOutline"
            slot="start"
            color="primary"
          ></ion-icon>
          <ion-label>
            <h2>{{ alert.name }}</h2>
            <p class="alert-detail">
              {{ getAlertTypeLabel(alert.type || 'custom') }}
              <span v-if="alert.overspeed_speed"> - Limite: {{ alert.overspeed_speed }} km/h</span>
              <span v-if="alert.devices && alert.devices.length > 0"> - {{ alert.devices.length }} véhicule(s)</span>
            </p>
            <p v-if="alert.email || alert.mobile_phone" class="notification-indicators">
              <ion-icon v-if="alert.email" :icon="mailOutline" color="primary" size="small"></ion-icon>
              <ion-icon v-if="alert.mobile_phone" :icon="chatbubbleOutline" color="secondary" size="small"></ion-icon>
            </p>
          </ion-label>
          <ion-icon
            :icon="settingsOutline"
            slot="end"
            color="medium"
          ></ion-icon>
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
  settingsOutline
} from 'ionicons/icons';
import { useAlertStore, type Alert } from '@/stores/alertStore';
import AlertSettingsModal from '@/components/AlertSettingsModal.vue';

const alertStore = useAlertStore();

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
  'ignition_on': 'Contact mis',
  'ignition_off': 'Contact coupé',
  'fuel_drop': 'Chute de carburant',
  'maintenance': 'Maintenance',
  'custom': 'Personnalisée'
};

const getAlertTypeLabel = (type: string): string => {
  return alertTypeLabels[type] || type;
};

// Modal functions
const openAlertSettings = (alert: Alert) => {
  selectedAlert.value = alert;
  isModalOpen.value = true;
};

const closeAlertSettings = () => {
  isModalOpen.value = false;
  selectedAlert.value = null;
};

const refreshAlerts = async () => {
  await alertStore.fetchAlerts();
};

// Handle pull-to-refresh
const handleRefresh = async (event: any) => {
  await alertStore.fetchAlerts();
  event.target.complete();
};

onMounted(() => {
  alertStore.fetchAlerts();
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
</style>
