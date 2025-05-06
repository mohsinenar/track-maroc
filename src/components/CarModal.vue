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

      <div class="car-modal-content">
        <div class="car-status-indicator" @click="goToCarMap" style="background: #007aff;">
          <ion-icon :icon="mapOutline" class="status-icon"/>
          <span class="status-text">Map</span>
        </div>
        <div class="car-status-indicator" :style="{ background: getStatusColor(car.online) }">
          <ion-icon :icon="getStatusIcon(car.online)" class="status-icon"/>
          <span class="status-text">{{ getStatusLabel(car.online) }}</span>
        </div>

        <!-- Basic Car Info -->
        <ion-card class="info-card">
          <ion-card-header>
            <ion-card-title>Basic Information</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <div class="sensor-grid">
              <!-- Speed Item -->
              <div class="sensor-item">
                <div class="sensor-icon-container speed-sensor">
                  <ion-icon :icon="speedometerOutline"/>
                </div>
                <div class="sensor-data">
                  <h3>Speed</h3>
                  <p class="sensor-value" :class="getSpeedClass(car.speed)">{{ car.speed }} km/h</p>
                </div>
              </div>

              <!-- Location Item -->
              <div class="sensor-item">
                <div class="sensor-icon-container location-sensor">
                  <ion-icon :icon="locationOutline"/>
                </div>
                <div class="sensor-data">
                  <h3>Location</h3>
                  <p class="sensor-value">{{ car.address && car.address !== '-' ? car.address : 'Not available' }}</p>
                </div>
              </div>
            </div>
          </ion-card-content>
        </ion-card>

        <!-- Sensors -->
        <ion-card class="sensor-card" v-if="car.sensors && car.sensors.length">
          <ion-card-header>
            <ion-card-title>Sensors</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <div class="sensor-grid">
              <div v-for="(sensor, index) in car.sensors" :key="index" class="sensor-item"
                   :class="getSensorCardClass(sensor)">
                <div class="sensor-icon-container" :class="getSensorIconClass(sensor)">
                  <ion-icon :icon="getSensorIcon(sensor)"/>
                </div>
                <div class="sensor-data">
                  <h3>{{ sensor.name }}</h3>
                  <p class="sensor-value">{{ sensor.value }}</p>
                </div>
              </div>
            </div>
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import {defineEmits, defineProps} from 'vue';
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
  IonModal,
  IonTitle,
  IonToolbar
} from '@ionic/vue';
import {
  analyticsOutline,
  carOutline,
  carSportOutline,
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
import { useRouter } from 'vue-router';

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

const getSensorIconClass = (sensor: any) => {
  const type = sensor.type?.toLowerCase();
  const name = sensor.name?.toLowerCase();

  if (type === 'acc') return 'contact-sensor';
  if (name.includes('carburant') || type === 'fuel_tank') return 'fuel-sensor';
  if (name.includes('temperature') || name.includes('temp')) return 'temp-sensor';
  if (name.includes('rpm') || name.includes('moteur')) return 'engine-sensor';

  return '';
};

const getSensorCardClass = (sensor: any) => {
  const type = sensor.type?.toLowerCase();

  if (type === 'acc') {
    return sensor.value === 'On' ? 'active-sensor' : 'inactive-sensor';
  }

  return '';
};
</script>

<style scoped>
.car-modal-content {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  padding-bottom: 20px;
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
  color: white;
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

.info-card, .sensor-card {
  margin-bottom: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

ion-card-title {
  font-size: 1.2rem;
  font-weight: 600;
}

/* Sensor Grid Styling */
.sensor-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 8px 0;
}

.sensor-item {
  background: #f8f8f8;
  border-radius: 10px;
  padding: 14px;
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: center;
  transition: transform 0.2s, box-shadow 0.2s;
  border-left: 4px solid #ddd;
  gap: 16px;
}

.sensor-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.sensor-icon-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: #e1e1e1;
  flex-shrink: 0;
}

.sensor-icon-container ion-icon {
  font-size: 26px;
  color: #555;
}

.sensor-data {
  flex: 1;
  text-align: left;
}

.sensor-data h3 {
  margin: 0 0 6px 0;
  font-size: 0.9rem;
  font-weight: 600;
  color: #222;
}

.sensor-value {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 500;
  color: #444;
}

.active-sensor {
  border-left: 4px solid #2dd36f;
}

.inactive-sensor {
  border-left: 4px solid #eb445a;
}

.speed-sensor {
  background-color: #ffeaf4;
}

.speed-sensor ion-icon {
  color: #cf2e74;
}

.location-sensor {
  background-color: #e8f8ff;
}

.location-sensor ion-icon {
  color: #0088cc;
}
</style>