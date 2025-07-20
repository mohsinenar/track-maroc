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
    <ion-content class="ion-padding" v-if="event">
      <div v-if="hasCoords" class="map-container">
        <l-map
          :zoom="16"
          :center="[event.latitude, event.longitude]"
          style="height: 100%; width: 100%;"
          :use-global-leaflet="false"
          :options="mapConfig.options" 
        >
      <map-layers />

          <l-marker :lat-lng="[event.latitude, event.longitude]">
            <l-icon icon-url="assets/notification.png" :icon-anchor="[13.5, 44]" :icon-size="[27, 44]" />
            <l-popup :options="{ permanent: true }" :opened="true">
              <div class="event-popup-details">
                <div>
                  <strong>Message:</strong> {{ event.message || event.name }}
                </div>
                <div>
                  <strong>Véhicule:</strong> {{ event.device_name || (event.device && event.device.name) }}
                </div>
                <div>
                  <strong>Date:</strong> {{ formatFullDateTime(event.time) }}
                </div>
                <div v-if="event.speed !== undefined">
                  <strong>Vitesse:</strong> {{ event.speed }} km/h
                </div>
                <div v-if="event.altitude !== undefined">
                  <strong>Altitude:</strong> {{ event.altitude }} m
                </div>
                <div v-if="event.address">
                  <strong>Adresse:</strong> {{ event.address }}
                </div>
              </div>
            </l-popup>
          </l-marker>
        </l-map>
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { defineEmits, defineProps, computed } from 'vue';
import mapConfig from '@/config/mapConfig.ts';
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
import { 
  closeOutline,
  speedometerOutline, 
  warningOutline, 
  informationCircleOutline,
  carOutline,
  locationOutline, 
  personRemove
} from 'ionicons/icons';
import { LMap, LIcon, LMarker, LPopup } from '@vue-leaflet/vue-leaflet';
import type { Event } from '@/stores/eventStore';
import MapLayers from './MapLayers.vue';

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

const hasCoords = computed(() => {
  return (
    props.event &&
    typeof props.event.latitude === 'number' &&
    typeof props.event.longitude === 'number'
  );
});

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
.map-container {
  height: calc(100vh - 56px); /* fill modal except header */
  width: 100vw;
  min-height: 400px;
  position: absolute;
  top: 0;
  left: 0;
}

.event-popup-details {
  min-width: 220px;
  font-size: 0.98em;
  line-height: 1.5;
}

:deep(.leaflet-container) {
  background: #f8f9fa;
  height: 100% !important;
  width: 100% !important;
}
</style>