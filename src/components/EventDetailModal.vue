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
          style="height: 250px; width: 100%;"
          :use-global-leaflet="false"
        >
          <l-tile-layer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />
          <l-marker :lat-lng="[event.latitude, event.longitude]" />
        </l-map>
      </div>
      <ion-list>
        <ion-item>
          <ion-label>
            <strong>Type:</strong> {{ getEventTypeLabel(event.type) }}
          </ion-label>
          <ion-badge :color="getEventColor(event.type)">
            <ion-icon :icon="getEventIcon(event.type)" style="margin-right: 4px;" />
            {{ event.type }}
          </ion-badge>
        </ion-item>
        <ion-item>
          <ion-label>
            <strong>Message:</strong> {{ event.message || event.name }}
          </ion-label>
        </ion-item>
        <ion-item>
          <ion-label>
            <strong>Véhicule:</strong> {{ event.device_name || (event.device && event.device.name) }}
          </ion-label>
        </ion-item>
        <ion-item>
          <ion-label>
            <strong>Date:</strong> {{ formatFullDateTime(event.time) }}
          </ion-label>
        </ion-item>
        <ion-item v-if="event.speed !== undefined">
          <ion-label>
            <strong>Vitesse:</strong> {{ event.speed }} km/h
          </ion-label>
        </ion-item>
        <ion-item v-if="event.altitude !== undefined">
          <ion-label>
            <strong>Altitude:</strong> {{ event.altitude }} m
          </ion-label>
        </ion-item>
        <ion-item v-if="event.address">
          <ion-label>
            <strong>Adresse:</strong> {{ event.address }}
          </ion-label>
        </ion-item>
      </ion-list>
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
import { 
  closeOutline,
  speedometerOutline, 
  warningOutline, 
  informationCircleOutline,
  carOutline,
  locationOutline 
} from 'ionicons/icons';
import { LMap, LTileLayer, LMarker } from '@vue-leaflet/vue-leaflet';
import type { Event } from '@/stores/eventStore';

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
  height: 250px;
  width: 100%;
  margin-bottom: 16px;
}
</style>
