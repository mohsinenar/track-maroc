<template>
  <ion-modal :is-open="isOpen" @didDismiss="closeModal">
    <ion-header>
      <ion-toolbar>
        <ion-title size="small">{{ car?.name || car?.title || 'Détails du véhicule' }}</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="closeModal">
            <ion-icon :icon="closeOutline" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-list>
        <ion-item>
          <ion-grid>
            <ion-row>
              <ion-col size="12">
                <ion-button expand="block" :color="getStatusChipColor(car.online)" @click="goToCarMap">
                  <ion-icon slot="start" :icon="getStatusIcon(car.online)"></ion-icon>
                  {{ getStatusLabel(car.online) }}
                </ion-button>
              </ion-col>
              <ion-col size="12">
                <ion-button expand="block" color="primary" @click="goToCarMap">
                  <ion-icon slot="start" :icon="mapOutline"></ion-icon>
                  Localiser sur la carte
                </ion-button>
              </ion-col>

              <ion-col size="12">
                <ion-button expand="block" color="primary" @click="openCommandList">
                  <ion-icon slot="start" :icon="sendOutline"></ion-icon>
                  Envoyer commande
                </ion-button>
              </ion-col>

            </ion-row>
            
          </ion-grid>
        </ion-item>
        <ion-item-divider v-if="historyData">
          <ion-label> Statistiques pour aujourd'hui :</ion-label>
        </ion-item-divider>
        <ion-item v-if="!historyData" lines="full">
          <ion-progress-bar type="indeterminate"></ion-progress-bar>
        </ion-item>
        <ion-item v-if="historyData" lines="full">
          <ion-icon :icon="navigateOutline" slot="start" color="success"></ion-icon>
          <ion-label>
            <ion-note>Distance parcourue :</ion-note>
            <p><strong>{{ historyData.distance_sum }}</strong></p>
          </ion-label>
        </ion-item>
        <ion-item v-if="historyData" lines="full">
          <ion-icon :icon="waterOutline" slot="start" color="success"></ion-icon>
          <ion-label>
            <ion-note>Consommation :</ion-note>
            <p><strong>{{ computeFuel(historyData) }} L</strong></p>
          </ion-label>
        </ion-item>
        <ion-item-divider>
          <ion-label> Informations: </ion-label>
        </ion-item-divider>
        <ion-item lines="full">
          <ion-icon :icon="speedometerOutline" slot="start" :color="getSpeedChipColor(car.speed)"></ion-icon>
          <ion-label>
            <ion-note>Vitesse:</ion-note>
            <p>{{ car.speed }} km/h</p>
          </ion-label>
        </ion-item>
        <ion-item lines="full">
          <ion-icon :icon="locationOutline" slot="start" color="primary"></ion-icon>
          <ion-label>
            <ion-note>Address:</ion-note>
            <p>{{ car.address && car.address !== '-' ? car.address : '-' }}</p>
          </ion-label>
        </ion-item>
        <ion-item lines="full" v-for="(sensor, index) in car.sensors" :key="index">
          <ion-icon :icon="getSensorIcon(sensor)" slot="start" :color="getSensorColor(sensor)"></ion-icon>
          <ion-label>
            <ion-note>{{ sensor.name }}</ion-note>
            <p>{{ sensor.value }}</p>
          </ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-modal>
  
  <CommandListModal 
    :is-open="isCommandModalOpen" 
    :car="car"
    @update:isOpen="isCommandModalOpen = $event" 
  />
</template>

<script setup lang="ts">
import {
  IonButton,
  IonButtons,
  IonItemDivider,
  IonProgressBar,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonNote,
  IonRow,
  IonTitle,
  IonToolbar
} from '@ionic/vue';
import {
  analyticsOutline,
  carOutline,
  carSportOutline,
  closeOutline,
  colorFill,
  flameOutline,
  locationOutline,
  mapOutline,
  navigateOutline,
  pauseCircleOutline,
  powerOutline,
  sendOutline,
  speedometerOutline,
  thermometerOutline,
  toggleOutline,
  waterOutline
} from 'ionicons/icons';
import { useRouter } from 'vue-router';
import { fetchHistoryUtil, computeFuel } from '@/utils/historyUtils';
import { format } from 'date-fns';
import { watch, ref } from 'vue';
import CommandListModal from './CommandListModal.vue';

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

const openCommandList = () => {
  isCommandModalOpen.value = true;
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


// New functions for sensor display
const getSensorIcon = (sensor: any) => {
  const type = sensor.type?.toLowerCase();
  const name = sensor.name?.toLowerCase();

  if (type === 'acc' || name.includes('contacte')) return toggleOutline;
  if (name.includes('carburant')) return colorFill;
  if (name.includes('kilometrage') || name.includes('distance')) return navigateOutline;
  if (name.includes('temperature') || name.includes('temp')) return thermometerOutline;
  if (name.includes('rpm') || name.includes('moteur')) return speedometerOutline;
  if (name.includes('conso')) return flameOutline;

  return analyticsOutline; // default icon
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

const historyData = ref<any>(null);
const loading = ref(false);
const error = ref('');
const isCommandModalOpen = ref(false);

watch(
  () => props.isOpen,
  async (isOpen) => {
    if (isOpen && props.car && props.car.id) {
      const today = format(new Date(), 'yyyy-MM-dd');
      loading.value = true;
      error.value = '';
      historyData.value = null;
      try {
        const data = await fetchHistoryUtil(props.car, today);
        historyData.value = data;
      } catch (e: any) {
        error.value = e.message || 'Failed to fetch history';
      } finally {
        loading.value = false;
      }
    }
  }
);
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