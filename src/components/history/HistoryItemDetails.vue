<template>
  <ion-modal :is-open="isOpen" @didDismiss="closeModal">
    <ion-header>
      <ion-toolbar>
        <ion-title>Détails de l'évènement</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="closeModal">Fermer</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <pre>
        {{ event }}
    </pre>
    <ion-content class="ion-padding" v-if="event">
      <ion-list>
        <ion-item>
          <ion-label>
            <h2>Horodatage</h2>
            <p>{{ formatDateTime(event.raw_time || event.time) }}</p>
          </ion-label>
        </ion-item>
        
        <!-- Dynamic Status Component Loading -->
        <component :is="getStatusComponent(event.status)" :event="event" v-if="event.status"></component>

        <!-- Show additional items for non-status specific information -->
        <template v-if="!isStatusComponentLoaded(event.status)">
          <ion-item>
            <ion-label>
              <h2>Statut</h2>
              <p>{{ getStatusLabel(event.status) }}</p>
            </ion-label>
            <ion-badge slot="end" :color="getStatusColor(event.status)">{{ getStatusLabel(event.status) }}</ion-badge>
          </ion-item>
          
          <ion-item v-if="event.status == 5">
            <ion-icon :icon="notificationsOutline" slot="start" color="tertiary"></ion-icon>
            <ion-label>
              <h2>Message de notification</h2>
              <p>{{ event.message || event.show || 'Notification' }}</p>
            </ion-label>
          </ion-item>

          <ion-item v-if="event.distance !== null && event.distance !== undefined">
            <ion-icon :icon="navigateOutline" slot="start" color="primary"></ion-icon>
            <ion-label>
              <h2>Distance parcourue</h2>
              <p>{{ event.distance }} km</p>
            </ion-label>
          </ion-item>
          
          <ion-item v-if="getSensorValue(event, 'speed')">
            <ion-icon :icon="speedometerOutline" slot="start" color="success"></ion-icon>
            <ion-label>
              <h2>Vitesse</h2>
              <p>{{ getSensorValue(event, 'speed') }} km/h</p>
            </ion-label>
          </ion-item>
          
          <ion-item v-if="getSensorValue(event, 'altitude')">
            <ion-icon :icon="analyticsOutline" slot="start" color="tertiary"></ion-icon>
            <ion-label>
              <h2>Altitude</h2>
              <p>{{ getSensorValue(event, 'altitude') }} m</p>
            </ion-label>
          </ion-item>
        </template>

        <!-- Other information remains unchanged -->
        <ion-item-group v-if="event.other_arr && event.other_arr.length">
          <ion-item-divider>
            <ion-label>Informations supplémentaires</ion-label>
          </ion-item-divider>
          <ion-item v-for="(info, idx) in event.other_arr" :key="idx">
            <ion-icon :icon="getInfoIcon(info)" slot="start" color="medium"></ion-icon>
            <ion-label>
              <p>{{ info }}</p>
            </ion-label>
          </ion-item>
        </ion-item-group>
        
        <ion-item-group v-if="event.sensors_values && event.sensors_values.length">
          <ion-item-divider>
            <ion-label>Capteurs</ion-label>
          </ion-item-divider>
          <ion-item v-for="(sensor, idx) in event.sensors_values" :key="idx">
            <ion-icon :icon="getSensorIcon(sensor)" slot="start" color="medium"></ion-icon>
            <ion-label>
              <h2>{{ sensor.name }}</h2>
              <p>{{ sensor.value }}</p>
            </ion-label>
          </ion-item>
        </ion-item-group>
      </ion-list>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemDivider,
  IonItemGroup,
  IonLabel,
  IonList,
  IonModal,
  IonTitle,
  IonToolbar
} from '@ionic/vue';
import {
  analyticsOutline,
  batteryFullOutline,
  navigateOutline,
  notificationsOutline,
  speedometerOutline,
  thermometerOutline
} from 'ionicons/icons';
import {defineEmits, defineProps} from 'vue';
import {format} from 'date-fns';

// Import status components
import MovingStatus from './status/MovingStatus.vue';
import StoppedStatus from './status/StoppedStatus.vue';
import IdleStatus from './status/IdleStatus.vue';
import OfflineStatus from './status/OfflineStatus.vue';
import NotificationStatus from './status/NotificationStatus.vue';

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  },
  event: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['update:isOpen']);

const closeModal = () => {
  emit('update:isOpen', false);
};

function formatDateTime(timestamp) {
  if (!timestamp) return 'N/A';
  
  if (typeof timestamp === 'string' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(timestamp)) {
    return timestamp;
  }
  
  try {
    const date = new Date(typeof timestamp === 'string' ? parseInt(timestamp) * 1000 : timestamp * 1000);
    return format(date, 'dd/MM/yyyy HH:mm:ss');
  } catch (e) {
    return timestamp?.toString() || 'N/A';
  }
}

function getStatusLabel(status) {
  const statusMap = {
    '1': 'En marche',
    '2': 'Arrêté',
    '3': 'Ralenti',
    '4': 'Hors ligne',
    '5': 'Notification'
  };
  
  return statusMap[status] || status;
}

function getStatusColor(status) {
  const colorMap = {
    '1': 'success',
    '2': 'danger',
    '3': 'warning',
    '4': 'medium',
    '5': 'tertiary'
  };
  
  return colorMap[status] || 'primary';
}

function getSensorValue(event, sensorId) {
  if (!event || !event.sensors_data || !Array.isArray(event.sensors_data)) {
    return null;
  }
  
  const sensor = event.sensors_data.find(s => s.id === sensorId);
  return sensor ? sensor.value : null;
}

function getInfoIcon(info) {
  if (!info) return analyticsOutline;
  
  const infoLower = info.toLowerCase();
  
  if (infoLower.includes('battery')) {
    return batteryFullOutline;
  } else if (infoLower.includes('ip')) {
    return locationOutline;
  } else if (infoLower.includes('temp')) {
    return thermometerOutline;
  } else if (infoLower.includes('fuel') || infoLower.includes('carb')) {
    return waterOutline;
  }
  
  return analyticsOutline;
}

function getSensorIcon(sensor) {
  if (!sensor || !sensor.name) return analyticsOutline;
  
  const name = sensor.name.toLowerCase();
  
  if (name.includes('temp') || name.includes('température')) {
    return thermometerOutline;
  } else if (name.includes('batt')) {
    return batteryFullOutline;
  } else if (name.includes('carb') || name.includes('fuel')) {
    return waterOutline;
  } else if (name.includes('speed') || name.includes('vitesse')) {
    return speedometerOutline;
  }
  
  return analyticsOutline;
}

// Function to get the appropriate status component
function getStatusComponent(status) {
  const statusMap = {
    '1': MovingStatus,
    '2': StoppedStatus,
    '3': IdleStatus,
    '4': OfflineStatus,
    '5': NotificationStatus
  };
  
  return statusMap[status] || null;
}

// Function to check if a status component is loaded
function isStatusComponentLoaded(status) {
  return ['1', '2', '3', '4', '5'].includes(status?.toString());
}
</script>