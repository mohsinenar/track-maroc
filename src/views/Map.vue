<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button></ion-menu-button>
        </ion-buttons>
        <ion-title size="small">Carte</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <div class="map-container">
        <l-map ref="map" v-model:zoom="zoom" :center="center" :use-global-leaflet="false" @ready="onMapReady" >
          <l-tile-layer
              url="https://mt0.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}&s=Ga"
              layer-type="base"
              name="Imagerie satellite Google"
              key="Google Satellite Imagery">
          </l-tile-layer>
          <l-marker
              v-for="car in cars"
              :key="car.id"
              :lat-lng="[car.lat, car.lng]">
              <l-tooltip :options="{permanent:false,direction:'top'}">
                {{ car.name }}
                <br>
                {{ car.time }} 
              </l-tooltip>
            <l-icon
              :icon-anchor="[13.5, 44]"
              :icon-size="[27, 44]"
              :icon-url="getCarIconUrl(car)"
            />
          </l-marker>

          <!-- Car trails -->
          <l-polyline
              v-for="car in cars"
              :key="`trail-${car.id}`"
              :lat-lngs="getCarTrail(car)"
              :color="getCarTrailColor(car)"
              :weight="3"
              :opacity="0.7"
              >
          </l-polyline>
        </l-map>
      </div>

      <!-- Car Modal Component -->
      <car-modal :is-open="isModalOpen" :car="selectedCar" @update:is-open="isModalOpen = $event"/>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {computed, onMounted, ref} from 'vue';
import {IonButtons,
   IonContent,
   IonHeader,
    IonMenuButton,
     IonPage,
      IonTitle,
       IonToolbar,
        IonIcon,
      } from '@ionic/vue';
import {useCarStore} from '@/stores/carStore';
import CarModal from '@/components/CarModal.vue';
import "leaflet/dist/leaflet.css";
import { format } from 'date-fns';

import {LIcon, LMap, LMarker, LPolyline, LTileLayer, LTooltip} from '@vue-leaflet/vue-leaflet';
import { informationCircle } from 'ionicons/icons';

const map = ref(null);
const zoom = ref(6);
const center = ref([31.7917, -7.0926]); // Morocco center coordinates
const isModalOpen = ref(false);
const selectedCar = ref(null);

// Import car store

const carStore = useCarStore();


const cars = computed(() => {
  if (!carStore.groups) {
    return [];
  }

  if (!Array.isArray(carStore.groups)) {
    return [];
  }

  const allCars = carStore.groups.flatMap(group => {
    if (!group.items || !Array.isArray(group.items)) {
      return [];
    }
    return group.items;
  });

  return allCars;
});

onMounted(async () => {
  if (!carStore.groups?.length) {
    await carStore.fetchCars();
  }

  // Force re-evaluation of cars computed property
  setTimeout(() => {
    if (cars.value.length > 0) {
    }
  }, 1000);
});

// Map ready callback
const onMapReady = async() => {
  if (cars.value && cars.value.length) {
    await fitMapToCars();
  }
};

// Fit map to all car markers
const fitMapToCars = async () => {
  if (map.value && cars.value && cars.value.length) {
    const bounds = [];

    for (const car of cars.value) {
      if (car.lat && car.lng) {
        bounds.push([car.lat, car.lng]);
      }
    }

    if (bounds.length > 0) {
      await map.value?.leafletObject?.fitBounds(bounds);
    } 
  }
};

// Get color for car square based on car status
const getCarColor = (car) => {
  if (!car || !car.online) return 'gray'; // Default color

  // Choose color based on car status
  if (car.online === 'online') {
    return '#2dd36f'; // Green
  } else if (car.online === 'offline') {
    return '#eb445a'; // Red
  } else if (car.online === 'ack') {
    return '#ffc409'; // Yellow
  }

  return '#3880ff'; // Blue
};

// Open car modal when marker is clicked
const openCarModal = (car) => {
  selectedCar.value = car;
  isModalOpen.value = true;
};

// Get car trail for a given car
const getCarTrail = (car) => {
  if (!car || !car.tail || !Array.isArray(car.tail) || car.tail.length === 0) {
    return [];
  }

  // Convert the tail coordinates from strings to numbers and create lat-lng pairs
  const tail = car.tail.map(point => {
    // Handle both string and number formats for coordinates
    const lat = typeof point.lat === 'string' ? parseFloat(point.lat) : point.lat;
    const lng = typeof point.lng === 'string' ? parseFloat(point.lng) : point.lng;

    return [lat, lng];
  });
  tail.push([parseFloat(car.lat), parseFloat(car.lng)]);
  return tail;
};

// Get color for car trail based on car status
const getCarTrailColor = (car) => {
  if (!car || !car.online) return 'gray'; // Default color

  // Choose color based on car status
  if (car.online === 'online') {
    return 'green';
  } else if (car.online === 'offline') {
    return 'red';
  } else if (car.online === 'ack') {
    return "#1E88E5";
  }

  return '#1E88E5';
};

// Calculate square bounds for car location (creates a square around the car position)
const getSquareBounds = (car) => {
  if (!car || !car.lat || !car.lng) {
    return [[0, 0], [0, 0]]; // Default bounds if no car position
  }

  // Size of the square in degrees (adjust based on zoom level for appropriate size)
  const offset = 0.0002; // roughly 20 meters at equator

  // Create a square around the car position
  return [
    [parseFloat(car.lat) - offset, parseFloat(car.lng) - offset],
    [parseFloat(car.lat) + offset, parseFloat(car.lng) + offset]
  ];
};

// Get HTML for car name with styling
const getCarNameHtml = (car) => {
  if (!car || !car.name) return '';

  const statusColor = car.online === 'online' ? '#2dd36f' :
      car.online === 'offline' ? '#eb445a' :
          car.online === 'ack' ? '#ffc409' : '#92949c';

  return `
    <div class="car-label" style="color: ${statusColor}">
      ${car.name}
    </div>
  `;
};



// Get icon URL from car data
const getCarIconUrl = (car) => {
  return "assets/" + car.online + ".png";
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

/* Style for car name labels */
:deep(.car-label) {
  white-space: nowrap;
  text-align: center;
  font-weight: bold;
  font-size: 12px;
  text-shadow: -1px -1px 0 white, 1px -1px 0 white, -1px 1px 0 white, 1px 1px 0 white;
  padding: 3px 5px;
  border-radius: 4px;
  background-color: rgba(255, 255, 255, 0.7);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  transform: translateY(-30px);
  pointer-events: none;
}
</style>