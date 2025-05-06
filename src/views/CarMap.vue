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
        <l-map 
          ref="map" 
          v-model:zoom="zoom" 
          :center="carPosition" 
          :use-global-leaflet="false" 
          @ready="onMapReady">
          <l-tile-layer
            url="https://mt0.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}&s=Ga"
            layer-type="base"
            name="Google Satellite Imagery"
            key="Google Satellite Imagery">
          </l-tile-layer>
          
          <!-- Single car marker with rotation -->
          <l-marker 
            v-if="car"
            :lat-lng="carPosition"
            @click="openCarModal(car)">
            <l-icon
              :icon-size="getIconSize(car)"
              :icon-anchor="getIconAnchor(car)"
              :icon-url="getCarIconUrl(car)"
              :style="getRotationStyle(car)"
            />
            <l-tooltip :options="{ permanent: true, direction: 'right' }">{{ car.name }}</l-tooltip>
          </l-marker>
          
          <!-- Car trail -->
          <l-polyline 
            v-if="car && carTrail.length > 0"
            :lat-lngs="carTrail"
            :color="getCarTrailColor(car)"
            :weight="3"
            :opacity="0.7">
          </l-polyline>
        </l-map>
      </div>

      <!-- Car Modal Component -->
      <car-modal :is-open="isModalOpen" :car="car" @update:is-open="isModalOpen = $event" />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue';
import { useCarStore } from '@/stores/carStore';
import CarModal from '@/components/CarModal.vue';
import "leaflet/dist/leaflet.css";

// Import Vue Leaflet components
import { LIcon, LMap, LMarker, LPolyline, LTileLayer, LTooltip } from '@vue-leaflet/vue-leaflet';

const route = useRoute();
const carId = computed(() => route.params.carId ? parseInt(route.params.carId as string) : null);

const map = ref(null);
const zoom = ref(15); // Higher zoom level for single car view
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
const carName = computed(() => car.value?.name || 'Car Details');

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
  // If we have a car, ensure we're centered on its position
  if (car.value && map.value && map.value.leafletObject) {
    map.value.leafletObject.setView(carPosition.value, zoom.value);
  }
};

// Open car modal
const openCarModal = (selectedCar) => {
  isModalOpen.value = true;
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

// Get icon size based on icon data from car
const getIconSize = (car) => {
  if (car?.icon?.width && car?.icon?.height) {
    return [car.icon.width, car.icon.height];
  }
  return [25, 33];
};

// Get icon anchor based on icon data
const getIconAnchor = (car) => {
  if (car?.icon?.width && car?.icon?.height) {
    return [car.icon.width / 2, car.icon.height];
  }
  return [12.5, 33];
};

const getCarIconUrl = (car) => {
  console.log(car.icon.path);
  return  "http://www.trackmaroc.com/" + car.icon.path;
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