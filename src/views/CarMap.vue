<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/map"></ion-back-button>
        </ion-buttons>
        <ion-title>{{ carName }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <div class="map-container">
        <l-map v-if="car" ref="map" v-model:zoom="zoom" :center="center" :use-global-leaflet="false"
          @ready="onMapReady">
          <l-tile-layer url="https://mt0.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}&s=Ga" layer-type="base"
            name="Imagerie satellite Google" key="Google Satellite Imagery">
          </l-tile-layer>

          <!-- Single car marker with rotation -->
          <l-marker :lat-lng="carPosition">
            <l-icon :icon-url="getCarIconUrl(car)" :style="getRotationStyle(car)" />
            <l-tooltip :options="{ permanent: false, direction: 'top' }">
              {{ car.time }}
            </l-tooltip>
          </l-marker>
          <l-polyline v-if="car && carTrail.length > 0" :lat-lngs="carTrail" :color="getCarTrailColor(car)" :weight="3"
            :opacity="0.7">
          </l-polyline>
          <ion-fab slot="fixed" vertical="top" horizontal="end">
            <ion-fab-button size="small">
              <ion-icon :icon="chevronDownCircleSharp"></ion-icon>
            </ion-fab-button>
            <ion-fab-list side="bottom">
              <ion-fab-button @click="openCarModal(car)" size="small">
                <ion-icon size="small" :icon="informationCircle"></ion-icon>
              </ion-fab-button>
              <ion-fab-button  @click="shareToMaps" size="small">
                <ion-icon size="small" :icon="navigateOutline"></ion-icon>
              </ion-fab-button>
            </ion-fab-list>
          </ion-fab>
        </l-map>
      </div>

      <!-- Car Modal Component -->
      <car-modal :is-open="isModalOpen" :car="car" @update:is-open="isModalOpen = $event" />
    </ion-content>
    <div v-if="car" class="digital-odometer">
      <Speedometer style="transform: scale(0.8);" :speed="car.speed || 0" :max="220" />
    </div>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { IonBackButton, IonButtons, IonContent, IonFab,IonIcon ,IonFabList ,IonFabButton, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue';
import { useCarStore } from '@/stores/carStore';
import CarModal from '@/components/CarModal.vue';
import Speedometer from '@/components/Speedometer.vue';
import "leaflet/dist/leaflet.css";

// Import Vue Leaflet components
import { LIcon, LMap, LMarker, LPolyline, LTileLayer, LTooltip } from '@vue-leaflet/vue-leaflet';
import { chevronDownCircle, chevronDownCircleOutline, chevronDownCircleSharp, chevronForwardCircle, informationCircle, navigateOutline } from 'ionicons/icons';
const center = ref([31.7917, -7.0926]); // Morocco center coordinates
const route = useRoute();
const carId = computed(() => route.params.carId ? parseInt(route.params.carId as string) : null);

const map = ref(null);
const zoom = ref(25);
const isModalOpen = ref(false);

// Import car store
const carStore = useCarStore();
const { groups, loading, error, fetchCars } = carStore;

// Find the specific car by ID
const car = computed(() => {
  if (!carStore.groups || !carId.value) return null;

  for (const group of carStore.groups) {
    if (!group.items || !Array.isArray(group.items)) continue;

    const foundCar = group.items.find(item => item.id === carId.value);
    if (foundCar) return foundCar;
  }

  return null;
});

// Car position for map center
const carPosition = computed(() => {
  if (!car.value || !car.value.lat || !car.value.lng) {
    return [31.7917, -7.0926]; // Default to Morocco center if no car found
  }

  return [parseFloat(car.value.lat), parseFloat(car.value.lng)];
});

// Car name for title
const carName = computed(() => car.value?.name || 'Détails du véhicule');

// Car trail
const carTrail = computed(() => {
  if (!car.value || !car.value.tail || !Array.isArray(car.value.tail) || car.value.tail.length === 0) {
    return [];
  }

  return car.value.tail.map(point => {
    const lat = typeof point.lat === 'string' ? parseFloat(point.lat) : point.lat;
    const lng = typeof point.lng === 'string' ? parseFloat(point.lng) : point.lng;
    return [lat, lng];
  });
});

onMounted(async () => {
  if (!carStore.groups?.length) {
    await carStore.fetchCars();
  }
});

// Watch for changes in car data and recenter the map if needed
watch(car, (newCar) => {
  if (newCar && map.value && map.value.leafletObject) {
    const newPosition = [parseFloat(newCar.lat), parseFloat(newCar.lng)];
    map.value.leafletObject.setView(newPosition, zoom.value);
  }
}, { deep: true });

// Map ready callback
const onMapReady = () => {
  if (car.value && map.value && map.value.leafletObject) {
    map.value.leafletObject.setView(carPosition.value, zoom.value);
  }
};

// Open car modal
const openCarModal = (selectedCar) => {
  isModalOpen.value = true;
};

// Share current car location to Google Maps or Waze
const shareToMaps = () => {
  if (!carPosition.value) return;
  const [lat, lng] = carPosition.value;
  // Prefer Google Maps, fallback to Waze
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  const wazeUrl = `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;
  // Try to open Google Maps, fallback to Waze
  window.open(googleMapsUrl, '_blank') || window.open(wazeUrl, '_blank');
};

// Get color for car trail based on car status
const getCarTrailColor = (car) => {
  if (!car || !car.online) return 'gray';

  if (car.online === 'online') {
    return 'green';
  } else if (car.online === 'offline') {
    return 'red';
  } else if (car.online === 'ack') {
    return 'yellow';
  }

  return 'blue';
};




const getCarIconUrl = (car) => {
  return "assets/" + car.online + ".png";
};

// Get rotation style based on car course
const getRotationStyle = (car) => {
  if (!car || car.course === undefined || car.course === null) {
    return {};
  }

  return {
    transform: `rotate(${car.course}deg)`,
    transformOrigin: 'center'
  };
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
  background-color: #fff !important;
  color: #e53935 !important;
  border: none;
  border-radius: 4px;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: bold;
}

:deep(.leaflet-tooltip-top:before) {
  border-top-color: #fff !important;
}

.car-speed-card-overlay {
  position: absolute;
  top: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  min-width: 220px;
  max-width: 90vw;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  pointer-events: none;
}

.digital-odometer {
  position: absolute;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  border-radius: 50%;
  display: flex;
  align-items: baseline;
  letter-spacing: 2px;
  font-size: 1.5em;
  pointer-events: none;
}

.odo-label {
  font-size: 1em;
  color: #aaa;
  margin-right: 10px;
  letter-spacing: 1px;
}

.odo-value {
  font-size: 1.2em;
  font-weight: bold;
  letter-spacing: 4px;
}

.odo-unit {
  font-size: 0.6em;
  color: #aaa;
  margin-left: 8px;
}
</style>