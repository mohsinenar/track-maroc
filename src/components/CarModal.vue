<template>
  <ion-modal :is-open="isOpen" @didDismiss="closeModal">
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ car?.name || car?.title || 'Car Details' }}</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="closeModal">
            <ion-icon :icon="closeOutline" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content v-if="car">
      <!-- Car Status Section -->
      <ion-list >
        <ion-item>
          <ion-grid>
            <ion-row>
              <ion-col size="12">
                <ion-chip :color="getStatusChipColor(car.online)" @click="goToCarMap">
                  <ion-icon :icon="getStatusIcon(car.online)"></ion-icon>
                  <ion-label>{{ getStatusLabel(car.online) }}</ion-label>
                </ion-chip>
              </ion-col>
              <ion-col size="6">
                <ion-chip :color="getSpeedChipColor(car.speed)">
                  <ion-icon :icon="speedometerOutline"></ion-icon>
                  <ion-label>{{ car.speed }} km/h</ion-label>
                </ion-chip>
              </ion-col>
              <ion-col size="6">
                <ion-chip color="primary" @click="goToCarMap">
                  <ion-icon :icon="mapOutline"></ion-icon>
                  <ion-label>Voir sur le map </ion-label>
                </ion-chip>
              </ion-col>
            </ion-row>
          </ion-grid>
        </ion-item>
      </ion-list>

      <!-- Location Section -->
      <ion-item lines="full">
        <ion-icon :icon="locationOutline" slot="start" color="primary"></ion-icon>
        <ion-label>
          <ion-note>Location</ion-note>
          <p>{{ car.address && car.address !== '-' ? car.address : 'Not available' }}</p>
        </ion-label>
      </ion-item>
      <ion-item lines="full" v-for="(sensor, index) in car.sensors" :key="index">
              <ion-icon :icon="getSensorIcon(sensor)" slot="start" :color="getSensorColor(sensor)"></ion-icon>
              <ion-label>
                <ion-note>{{ sensor.name }}</ion-note>
                <p>{{ sensor.value }}</p>
              </ion-label>
            </ion-item>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonModal,
  IonTitle,
  IonToolbar,
  IonAccordion,
  IonAccordionGroup,
  IonChip,
  IonGrid,
  IonRow,
  IonCol,
  IonList,
  IonListHeader,
  IonNote
} from '@ionic/vue';
import {
  analyticsOutline,
  carOutline,
  carSportOutline,
  closeOutline,
  flameOutline,
  locationOutline,
  mapOutline,
  navigateOutline,
  pauseCircleOutline,
  powerOutline,
  speedometerOutline,
  thermometerOutline,
  toggleOutline,
  waterOutline
} from 'ionicons/icons';
import {useRouter} from 'vue-router';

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
const router = useRouter();
const closeModal = () => {
  emit('update:isOpen', false);
};

const goToCarMap = () => {
  closeModal();
  router.push({ name: 'CarMap', params: { carId: props.car.id } });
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

// New functions for sensor display
const getSensorIcon = (sensor: any) => {
  const type = sensor.type?.toLowerCase();
  const name = sensor.name?.toLowerCase();

  if (type === 'acc' || name.includes('contacte')) return toggleOutline;
  if (name.includes('carburant')) return waterOutline;
  if (name.includes('kilometrage') || name.includes('distance')) return navigateOutline;
  if (name.includes('temperature') || name.includes('temp')) return thermometerOutline;
  if (name.includes('rpm') || name.includes('moteur')) return speedometerOutline;
  if (name.includes('conso')) return flameOutline;

  return analyticsOutline; // default icon
};

const getSensorCardClass = (sensor: any) => {
  const type = sensor.type?.toLowerCase();

  if (type === 'acc') {
    return sensor.value === 'On' ? 'active-sensor' : 'inactive-sensor';
  }

  return '';
};

const getStatusChipColor = (status: string) => {
  if (status === 'online') return 'success';
  if (status === 'offline') return 'danger';
  if (status === 'ack') return 'warning';
  return 'medium';
};

const getSpeedChipColor = (speed: number) => {
  if (speed > 80) return 'danger';
  if (speed > 0) return 'success';
  return 'medium';
};

const getSensorColor = (sensor: any) => {
  const type = sensor.type?.toLowerCase();
  const name = sensor.name?.toLowerCase();

  if (type === 'acc' || name.includes('contacte')) return 'tertiary';
  if (name.includes('carburant')) return 'primary';
  if (name.includes('kilometrage') || name.includes('distance')) return 'secondary';
  if (name.includes('temperature') || name.includes('temp')) return 'warning';
  if (name.includes('rpm') || name.includes('moteur')) return 'danger';
  if (name.includes('conso')) return 'success';

  return 'medium'; // default color
};
</script>

<style scoped>
/* Minimal styling - most styling comes from Ionic components */
ion-chip {
  height: auto;
  margin: 4px auto;
  padding: 8px 12px;
  width: 100%;
}
</style>