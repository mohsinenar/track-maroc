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
      <ion-card>
        <ion-card-header>
          <div class="event-header">
            <ion-icon 
              :icon="getEventIcon(event.type)" 
              :color="getEventColor(event.type)"
              size="large"
            ></ion-icon>
            <div class="event-title">
              <h2>{{ event.device_name }}</h2>
              <p>{{ event.name || event.message }}</p>
            </div>
            <ion-badge :color="getEventColor(event.type)">
              {{ getEventTypeLabel(event.type) }}
            </ion-badge>
          </div>
        </ion-card-header>
        <ion-card-content>
          <ion-list>
            <ion-item>
              <ion-label>
                <h3>Date et heure</h3>
                <p>{{ formatFullDateTime(event.time) }}</p>
              </ion-label>
            </ion-item>
            <ion-item v-if="event.speed">
              <ion-label>
                <h3>Vitesse</h3>
                <p class="speed-value">{{ event.speed }} km/h</p>
              </ion-label>
            </ion-item>
            <ion-item v-if="event.latitude && event.longitude">
              <ion-label>
                <h3>Position</h3>
                <p>{{ event.latitude.toFixed(6) }}, {{ event.longitude.toFixed(6) }}</p>
              </ion-label>
            </ion-item>
            <ion-item v-if="event.address">
              <ion-label>
                <h3>Adresse</h3>
                <p>{{ event.address }}</p>
              </ion-label>
            </ion-item>
            <ion-item v-if="event.detail">
              <ion-label>
                <h3>Détails</h3>
                <p>{{ event.detail }}</p>
              </ion-label>
            </ion-item>
          </ion-list>
        </ion-card-content>
      </ion-card>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { defineEmits, defineProps } from 'vue';
import {
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonIcon,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardContent,
  IonList,
  IonItem,
  IonLabel,
  IonBadge,
  onIonViewWillEnter,
  useBackButton
} from '@ionic/vue';
import { 
  closeOutline,
  speedometerOutline, 
  warningOutline, 
  informationCircleOutline,
  carOutline,
  locationOutline 
} from 'ionicons/icons';
import type { Event } from '@/stores/eventStore';

interface Props {
  isOpen: boolean;
  event: Event | null;
}

onIonViewWillEnter(() => {
  useBackButton(10, () => {
    closeModal();
  });
});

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
</style>
