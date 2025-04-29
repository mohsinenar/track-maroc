<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button></ion-menu-button>
        </ion-buttons>
        <ion-title>Map</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" >
      <div class="map-container">
        <l-map ref="map" v-model:zoom="zoom" :center="center" :use-global-leaflet="false" @ready="onMapReady">
          <l-tile-layer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" layer-type="base" name="OpenStreetMap"></l-tile-layer>
          
          <l-marker v-for="car in cars" :key="car.id" :lat-lng="[car.lat, car.lng]" @click="openCarModal(car)">
            <l-icon :icon-url="getCarIcon(car)" :icon-size="[30, 30]" :icon-anchor="[15, 15]"></l-icon>
            <l-tooltip>{{ car.name }}</l-tooltip>
          </l-marker>
        </l-map>
      </div>

      <!-- Car Modal Component -->
      <car-modal :is-open="isModalOpen" :car="selectedCar" @update:is-open="isModalOpen = $event" />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { 
  IonPage, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent,
  IonButtons,
  IonMenuButton
} from '@ionic/vue';
import { useCarStore } from '@/stores/carStore';
import CarModal from '@/components/CarModal.vue';
import "leaflet/dist/leaflet.css";

// Import Vue Leaflet components
import { LMap, LTileLayer, LMarker, LIcon, LTooltip } from '@vue-leaflet/vue-leaflet';

const map = ref(null);
const zoom = ref(6);
const center = ref([31.7917, -7.0926]); // Morocco center coordinates
const isModalOpen = ref(false);
const selectedCar = ref(null);

// Import car store

const carStore = useCarStore();
const { groups, loading, error, fetchCars } = carStore;


const cars = computed(() => {
  if (!groups.value || !Array.isArray(groups.value)) {
    return [];
  }
  return groups.value.flatMap(group => (group.items || []));
});

onMounted(async () => {
  if (!groups.value?.length) {
    await fetchCars();
  }
});

// Map ready callback
const onMapReady = () => {
  // Fit bounds to car markers if there are cars
  if (cars.value.length) {
    fitMapToCars();
  }
};

// Fit map to all car markers
const fitMapToCars = () => {
  if (map.value && cars.value.length) {
    const bounds = [];
    
    for (const car of cars.value) {
      if (car.lat && car.lng) {
        bounds.push([car.lat, car.lng]);
      }
    }
    
    if (bounds.length > 0) {
      map.value.leafletObject.fitBounds(bounds);
    }
  }
};

// Get appropriate car icon based on car status
const getCarIcon = (car) => {
  if (!car || !car.online) return '/favicon.png'; // Default icon
  
  // Choose icon based on car status
  if (car.online === 'online') {
    return '/assets/marker-green.png';
  } else if (car.online === 'offline') {
    return '/assets/marker-red.png';
  } else if (car.online === 'ack') {
    return '/assets/marker-yellow.png';
  }
  
  return '/assets/marker-blue.png';
};

// Open car modal when marker is clicked
const openCarModal = (car) => {
  selectedCar.value = car;
  isModalOpen.value = true;
};
</script>

<style scoped>
.map-container {
  width: 100%;
  height: 100%;
}

/* Override Leaflet default styles */
:deep(.leaflet-container) {
  width: 100%;
  height: 100%;
}

/* Style marker tooltip */
:deep(.leaflet-tooltip) {
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  border: none;
  border-radius: 4px;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: bold;
}

:deep(.leaflet-tooltip-top:before) {
  border-top-color: rgba(0, 0, 0, 0.7);
}
</style>