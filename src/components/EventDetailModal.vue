<template>
  <ion-modal :is-open="isOpen" @did-dismiss="closeModal">
    <ion-header>
      <ion-toolbar>
        <ion-title size="small">Détails de l'événement</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="closeModal">
            <ion-icon :icon="closeOutline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true" v-if="event">
      <div class="map-container">
        <l-map :zoom="16" :options="mapConfig.options" :center="[event.latitude, event.longitude]"
          style="height: 100%; width: 100%;" :use-global-leaflet="false">
          <map-layers />

          <l-marker :lat-lng="[event.latitude, event.longitude]">
            <l-popup >
                    <div><strong>Type:</strong> {{ getEventTypeLabel(event.type) }}</div>
                    <div><strong>Message:</strong> {{ event.message || event.name }}</div>
                    <div><strong>Véhicule:</strong> {{ event.device_name || (event.device && event.device.name) }}</div>
                    <div><strong>Date:</strong> {{ formatFullDateTime(event.time) }}</div>
                    <div><strong v-if="event.speed !== undefined">Vitesse:</strong> {{ event.speed }} km/h</div>
                    <div><strong v-if="event.altitude !== undefined">Altitude:</strong> {{ event.altitude }} m</div>
                    <strong v-if="event.address">Adresse:</strong> {{ event.address }}
            </l-popup>
            <l-icon icon-url="assets/notification.png" :icon-anchor="[13.5, 20]" :icon-size="[27, 40]" :popup-anchor="[0, -41]" />
          </l-marker>
        </l-map>
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { defineEmits, defineProps, computed } from 'vue';
import {
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonIcon,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonBadge,
} from '@ionic/vue';
import MapLayers from './MapLayers.vue';
import {
  closeOutline,
  speedometerOutline,
  warningOutline,
  informationCircleOutline,
  carOutline,
  locationOutline
} from 'ionicons/icons';
import { LMap, LMarker, LIcon, LPopup } from '@vue-leaflet/vue-leaflet';
import type { Event } from '@/stores/eventStore';
import mapConfig from '@/config/mapConfig';

interface Props {
  isOpen: boolean;
  event: Event | null;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  close: [];
}>();

const closeModal = () => {
  emit('close');
};



const getEventIcon = (type: string) => {
  switch (type) {
    case 'overspeed':
      return speedometerOutline;
    case 'geofence':
      return locationOutline;
    case 'engine':
      return carOutline;
    case 'warning':
      return warningOutline;
    default:
      return informationCircleOutline;
  }
};

const getEventColor = (type: string) => {
  switch (type) {
    case 'overspeed':
      return 'warning'; // Changed from 'danger' to 'warning'
    case 'geofence':
      return 'primary';
    case 'engine':
      return 'success';
    case 'warning':
      return 'medium';
    default:
      return 'medium';
  }
};

const getEventTypeLabel = (type: string) => {
  switch (type) {
    case 'overspeed':
      return 'Survitesse';
    case 'geofence':
      return 'Zone géographique';
    case 'engine':
      return 'Moteur';
    case 'warning':
      return 'Alerte';
    default:
      return 'Information';
  }
};

const formatFullDateTime = (timeString: string) => {
  try {
    const date = new Date(timeString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  } catch {
    return timeString;
  }
};
</script>

<style scoped>
.event-header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.event-title {
  flex: 1;
}

.event-title h2 {
  margin: 0;
  font-size: 1.2em;
  font-weight: 600;
}

.event-title p {
  margin: 4px 0 0 0;
  color: var(--ion-color-medium);
}

.speed-value {
  font-weight: 600;
  color: var(--ion-color-warning-shade);
}

ion-item {
  --inner-padding-top: 12px;
  --inner-padding-bottom: 12px;
}

.map-container {
  width: 100%;
  height: 100%;
}
</style>
