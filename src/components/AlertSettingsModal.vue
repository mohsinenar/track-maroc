<template>
  <ion-modal :is-open="isOpen" @will-dismiss="$emit('close')">
    <ion-header>
          <ion-toolbar>
      <ion-buttons slot="start">
        <ion-button color="medium" @click="$emit('close')">Cancel</ion-button>
      </ion-buttons>
        <ion-title>Configuration</ion-title>
      <ion-buttons slot="end">
        <ion-button @click="saveChanges" :strong="true">Sauvegarder</ion-button>
      </ion-buttons>
    </ion-toolbar>
    </ion-header>
    
    <ion-content v-if="alert">
      <ion-segment v-model="selectedTab" @ionChange="onTabChange">
        <ion-segment-button value="general">
          <ion-label>Général</ion-label>
        </ion-segment-button>
        <ion-segment-button value="alert-type">
          <ion-label>Type d'alerte</ion-label>
        </ion-segment-button>
        <ion-segment-button value="notifications">
          <ion-label>Notifications</ion-label>
        </ion-segment-button>
      </ion-segment>

      <!-- Tab 1: General Information -->
      <div v-show="selectedTab === 'general'">

            <ion-item lines="full">
              <ion-icon :icon="textOutline" slot="start" color="medium"></ion-icon>
                            <IonInput 
                v-model="editableAlert.name"
                placeholder="Nom de l'alerte"
                :maxlength="100"
              />
            </ion-item>
            
            <ion-item lines="full">
              <ion-icon :icon="editableAlert.active === 1 ? checkmarkCircleOutline : pauseCircleOutline" 
                       slot="start" 
                       :color="editableAlert.active === 1 ? 'success' : 'medium'"></ion-icon>
              <ion-toggle 
                :checked="editableAlert.active === 1"
                @ionChange="onActiveToggle"
              >
                <ion-label>Alerte {{ editableAlert.active === 1 ? 'active' : 'inactive' }}</ion-label>
              </ion-toggle>
            </ion-item>
                <ion-item-divider>
                    <ion-label> {{ alert.devices.length }} véhicule(s) configuré(s)</ion-label>
                </ion-item-divider>
            <ion-item lines="none" v-if="alert.devices && alert.devices.length > 0">
              <ion-icon :icon="checkmarkCircleOutline" slot="start" color="success"></ion-icon>
              <ion-label>
                <h3>{{ alert.devices.length }} véhicule(s) configuré(s)</h3>
                <p>Cette alerte s'applique à {{ alert.devices.length }} véhicule{{ alert.devices.length > 1 ? 's' : '' }}</p>
              </ion-label>
            </ion-item>
            
            <ion-item lines="none" v-else>
              <ion-icon :icon="alertCircleOutline" slot="start" color="warning"></ion-icon>
              <ion-label>
                <h3>Aucun véhicule associé</h3>
                <p>Cette alerte n'est associée à aucun véhicule</p>
              </ion-label>
            </ion-item>
        <ion-card v-if="alert.geofences && alert.geofences.length > 0">
            <ion-item lines="none">
              <ion-icon :icon="checkmarkCircleOutline" slot="start" color="success"></ion-icon>
              <ion-label>
                <h3>{{ alert.geofences.length }} zone(s) configurée(s)</h3>
                <p>Cette alerte s'applique à {{ alert.geofences.length }} géofence{{ alert.geofences.length > 1 ? 's' : '' }}</p>
              </ion-label>
            </ion-item>
        </ion-card>
      </div>

      <!-- Tab 2: Alert Type Configuration -->
      <div v-show="selectedTab === 'alert-type'">

            <ion-item lines="full">
              <ion-icon :icon="notificationsOutline" slot="start" color="primary"></ion-icon>
              <ion-select
                v-model="editableAlert.type"
                label="Type d'alerte"
                label-placement="stacked"
                placeholder="Sélectionnez un type"
                interface="popover"
              >
                <ion-select-option value="overspeed">Excès de vitesse</ion-select-option>
                <ion-select-option value="geofence_enter">Entrée géofence</ion-select-option>
                <ion-select-option value="geofence_exit">Sortie géofence</ion-select-option>
                <ion-select-option value="offline">Hors ligne</ion-select-option>
                <ion-select-option value="online">En ligne</ion-select-option>
                <ion-select-option value="stop_duration">Arrêt prolongé</ion-select-option>
                <ion-select-option value="move_duration">Mouvement prolongé</ion-select-option>
                <ion-select-option value="idle_duration">Ralenti prolongé</ion-select-option>
                <ion-select-option value="ignition_on">Contact mis</ion-select-option>
                <ion-select-option value="ignition_off">Contact coupé</ion-select-option>
                <ion-select-option value="fuel_drop">Chute de carburant</ion-select-option>
                <ion-select-option value="maintenance">Maintenance</ion-select-option>
              </ion-select>
            </ion-item>

            <!-- Overspeed specific settings -->
            <div v-if="editableAlert.type === 'overspeed'">
              <ion-item lines="full">
                <ion-icon :icon="speedometerOutline" slot="start" color="warning"></ion-icon>
                <ion-input
                  v-model="editableAlert.overspeed_speed"
                  type="number"
                  label="Limite de vitesse (km/h)"
                  label-placement="stacked"
                  placeholder="80"
                  min="1"
                  max="300"
                ></ion-input>
              </ion-item>
              
              <ion-item lines="full">
                <ion-icon :icon="navigateOutline" slot="start" color="medium"></ion-icon>
                <ion-input
                  v-model="editableAlert.overspeed_distance"
                  type="number"
                  label="Distance de dépassement (km)"
                  label-placement="stacked"
                  placeholder="1"
                  min="0.1"
                  step="0.1"
                ></ion-input>
              </ion-item>
            </div>

            <!-- Duration-based alerts -->
            <div v-if="editableAlert.type === 'stop_duration'">
              <ion-item lines="full">
                <ion-icon :icon="timeOutline" slot="start" color="medium"></ion-icon>
                <ion-input
                  v-model="editableAlert.stop_duration"
                  type="number"
                  label="Durée d'arrêt (minutes)"
                  label-placement="stacked"
                  placeholder="15"
                  min="1"
                ></ion-input>
              </ion-item>
            </div>

            <div v-if="editableAlert.type === 'idle_duration'">
              <ion-item lines="full">
                <ion-icon :icon="pauseCircleOutline" slot="start" color="medium"></ion-icon>
                <ion-input
                  v-model="editableAlert.idle_duration"
                  type="number"
                  label="Durée de ralenti (minutes)"
                  label-placement="stacked"
                  placeholder="10"
                  min="1"
                ></ion-input>
              </ion-item>
            </div>

            <div v-if="editableAlert.type === 'move_duration'">
              <ion-item lines="full">
                <ion-icon :icon="playCircleOutline" slot="start" color="medium"></ion-icon>
                <ion-input
                  v-model="editableAlert.move_duration"
                  type="number"
                  label="Durée de mouvement (minutes)"
                  label-placement="stacked"
                  placeholder="60"
                  min="1"
                ></ion-input>
              </ion-item>
            </div>

            <div v-if="editableAlert.type === 'offline'">
              <ion-item lines="full">
                <ion-icon :icon="cloudOfflineOutline" slot="start" color="medium"></ion-icon>
                <ion-input
                  v-model="editableAlert.offline_duration"
                  type="number"
                  label="Durée hors ligne (minutes)"
                  label-placement="stacked"
                  placeholder="30"
                  min="1"
                ></ion-input>
              </ion-item>
            </div>
      </div>

      <!-- Tab 3: Notifications Configuration -->
      <div v-show="selectedTab === 'notifications'">
            <ion-item lines="full">
              <ion-icon :icon="mailOutline" slot="start" color="primary"></ion-icon>
              <ion-input
                v-model="editableAlert.email"
                type="email"
                label="Email de notification"
                label-placement="stacked"
                placeholder="votre@email.com"
                :clear-input="true"
              ></ion-input>
            </ion-item>
            
            <ion-item lines="full">
              <ion-icon :icon="chatbubbleOutline" slot="start" color="secondary"></ion-icon>
              <ion-input
                v-model="editableAlert.mobile_phone"
                type="tel"
                label="Numéro de téléphone SMS"
                label-placement="stacked"
                placeholder="+212 6XX XXX XXX"
                :clear-input="true"
              ></ion-input>
            </ion-item>
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonModal,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonText,
  IonTitle,
  IonToggle,
  IonToolbar
} from '@ionic/vue';
import { 
  alertCircleOutline,
  bulbOutline,
  calendarOutline,
  carOutline,
  chatbubbleOutline, 
  checkmarkCircleOutline,
  checkmarkOutline,
  closeOutline, 
  cloudOfflineOutline,
  helpCircleOutline,
  informationCircleOutline,
  locationOutline,
  mailOutline, 
  navigateOutline,
  notificationsOffOutline,
  notificationsOutline,
  pauseCircleOutline,
  playCircleOutline,
  speedometerOutline,
  textOutline,
  timeOutline,
  warningOutline
} from 'ionicons/icons';
import type { Alert } from '@/stores/alertStore';
import { apiClient } from '@/services/apiClient';
import { authService } from '@/services/authService';

const props = defineProps<{
  isOpen: boolean;
  alert: Alert | null;
}>();

const emit = defineEmits<{
  close: [];
}>();

// Tab management
const selectedTab = ref('general');
const loading = ref(false);

// Editable alert data
const editableAlert = ref<Partial<Alert>>({});

const onTabChange = (event: any) => {
  selectedTab.value = event.detail.value;
};

const onActiveToggle = (event: any) => {
  editableAlert.value.active = event.detail.checked ? 1 : 0;
};

// Watch for alert changes to update editable data
watch(
  () => props.alert,
  (newAlert) => {
    if (newAlert) {
      editableAlert.value = { ...newAlert };
    } else {
      editableAlert.value = {};
    }
  },
  { immediate: true }
);

// Save changes function
const saveChanges = async () => {
  if (!props.alert || !editableAlert.value) return;
  
  loading.value = true;
  try {
    const token = await authService.getToken();
    if (!token) {
      throw new Error('Authentication required');
    }

    // Prepare data for API call
    const updateData = {
      user_api_hash: token,
      alert_id: props.alert.id,
      ...editableAlert.value
    };

    // Call edit alert API
    await apiClient.post('/edit_alert', updateData);
    
    // Close modal and refresh data in parent
    emit('close');
    
  } catch (error: any) {
    console.error('Failed to save alert:', error);
    // You could add a toast notification here
  } finally {
    loading.value = false;
  }
};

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

const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return dateString;
  }
};
</script>

<style scoped>
ion-segment {
  margin: 8px 16px;
}

ion-card-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

ion-item ion-icon[slot="start"] {
  margin-right: 8px;
}

ion-badge {
  font-size: 0.7em;
}
</style>