<template>
  <ion-modal :is-open="isOpen" @didDismiss="closeModal" class="car-details-modal">
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ car?.name || car?.title || 'Car Details' }}</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="closeModal">Close</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding" v-if="car">
        <pre>{{ car }}</pre>
      <div class="car-modal-content">
        <div class="car-status-indicator" :style="{ background: getStatusColor(car.online) }">
          <ion-icon :icon="getStatusIcon(car.online)" class="status-icon" />
          <span class="status-text">{{ getStatusLabel(car.online) }}</span>
        </div>
        
        <ion-list lines="full">
          <ion-item>
            <ion-label>
              <h2>Speed</h2>
              <p :class="['car-speed', getSpeedClass(car.speed)]">{{ car.speed }} km/h</p>
            </ion-label>
          </ion-item>
          
          <ion-item>
            <ion-label>
              <h2>Location</h2>
              <p>{{ car.address && car.address !== '-' ? car.address : 'Not available' }}</p>
            </ion-label>
          </ion-item>
          
          <ion-item v-if="car.lat && car.lng">
            <ion-label>
              <h2>Coordinates</h2>
              <p>{{ car.lat }}, {{ car.lng }}</p>
            </ion-label>
          </ion-item>
        </ion-list>
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue';
import { 
  IonModal, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent,
  IonButtons,
  IonButton,
  IonList,
  IonItem,
  IonLabel,
  IonIcon
} from '@ionic/vue';
import { carOutline, carSportOutline, pauseCircleOutline, powerOutline } from 'ionicons/icons';

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  },
  car: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['update:isOpen']);

const closeModal = () => {
  emit('update:isOpen', false);
};

const getStatusColor = (status: string) => {
  if (status === 'online') return '#2dd36f'; // green
  if (status === 'offline') return '#eb445a'; // red
  if (status === 'ack') return '#ffc409'; // yellow
  return '#92949c'; // gray
};

const getStatusLabel = (status: string) => {
  if (status === 'online') return 'En marche';
  if (status === 'offline') return 'Arrêté';
  if (status === 'ack') return 'En parking';
  return status;
};

const getStatusIcon = (status: string) => {
  if (status === 'online') return carSportOutline;
  if (status === 'offline') return powerOutline;
  if (status === 'ack') return pauseCircleOutline;
  return carOutline;
};

const getSpeedClass = (speed: number) => {
  if (speed > 80) return 'speed-high';
  if (speed > 0) return 'speed-moving';
  return 'speed-stopped';
};
</script>

<style scoped>
.car-modal-content {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.car-status-indicator {
  width: 100%;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
  border-radius: 8px;
}
.status-icon {
  font-size: 2em;
  margin-right: 8px;
}
.status-text {
  font-size: 1.2em;
  font-weight: 500;
}
.car-speed.speed-high {
  color: #eb445a;
  font-weight: 600;
}
.car-speed.speed-moving {
  color: #2dd36f;
  font-weight: 600;
}
.car-speed.speed-stopped {
  color: #92949c;
}
</style>