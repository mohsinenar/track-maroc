<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/map"></ion-back-button>
        </ion-buttons>
        <ion-title size="small">{{ carName }} /// zoom:{{ zoom }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <div class="map-container">
        <l-map :options="mapConfig.options" v-if="car" ref="map" v-model:zoom="zoom" :center="center"
               :use-global-leaflet="false"
               @ready="onMapReady">
          <map-layers/>

          <!-- Single car marker with rotation -->
          <l-marker ref="carMarker" :lat-lng="carPosition">
            <l-icon
                :shadow-anchor="[13, 44]"
                :shadow-size="[27, 44]"
                :icon-anchor="[13.5, 44]"
                :icon-size="[27, 44]"
                :icon-url="getCarIconUrl(car)"
                :popup-anchor="[0, -44]"
            />
            <l-popup>
              {{ car.time }}
            </l-popup>
          </l-marker>
          <l-polyline v-if="car && carTrail.length > 0" :lat-lngs="carTrail" :color="getCarTrailColor(car)" :weight="3"
                      :opacity="0.7">
          </l-polyline>
          <ion-fab slot="fixed" vertical="top" horizontal="end">
            <ion-fab-button size="small" fill="clear">
              <ion-icon :icon="caretDown"></ion-icon>
            </ion-fab-button>
            <ion-fab-list side="bottom">
              <ion-fab-button @click="openCarModal(car)" size="small">
                <ion-icon size="small" :icon="informationCircle"></ion-icon>
              </ion-fab-button>
              <ion-fab-button @click="shareToMaps" size="small">
                <ion-icon size="small" :icon="navigateOutline"></ion-icon>
              </ion-fab-button>
            </ion-fab-list>
          </ion-fab>
        </l-map>
      </div>

      <!-- Car Modal Component -->
      <car-modal :is-open="isModalOpen" :car="car" @update:is-open="isModalOpen = $event"/>
    </ion-content>
    <div v-if="car" class="digital-odometer">
      <Speedometer :odometer="odometer" style="transform: scale(0.8);" :speed="car.speed || 0" :max="220"/>
    </div>
  </ion-page>
</template>

<script setup lang="ts">
import {computed, onMounted, onUnmounted, ref, watch} from 'vue';
import {useRoute} from 'vue-router';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonFabList,
  IonHeader,
  IonIcon,
  IonPage,
  IonTitle,
  IonToolbar
} from '@ionic/vue';
import {useCarStore} from '@/stores/carStore';
import CarModal from '@/components/CarModal.vue';
import MapLayers from '@/components/MapLayers.vue';
import Speedometer from '@/components/Speedometer.vue';
import "leaflet/dist/leaflet.css";
import mapConfig from '@/config/mapConfig';
import {LIcon, LMap, LMarker, LPolyline, LPopup} from '@vue-leaflet/vue-leaflet';
import {caretDown, informationCircle, navigateOutline} from 'ionicons/icons';

const center = ref([mapConfig.center.lat, mapConfig.center.lng]); // Morocco center coordinates
const route = useRoute();
const carId = computed(() => route.params.carId ? parseInt(route.params.carId as string) : null);

const map = ref(null);
const carMarker = ref(null);
const zoom = ref(15); // Default zoom level
const isModalOpen = ref(false);
const animationId = ref(null);
const animationState = ref({
  isRunning: false,
  startTime: 0,
  startTimestamp: 0,
  duration: 6000,
  startPos: null,
  endPos: null
});

// Import car store
const carStore = useCarStore();
const {groups, loading, error, fetchCars} = carStore;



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


// computed KILOMETRAGE

const odometer = computed(() => {
  if (!car.value || !Array.isArray(car.value.sensors)) return '0';
  const odoSensor = car.value.sensors.find(
    s => s.type === 'odometer' && (s.value || s.odometer_value)
  );
  if (!odoSensor) return '0';
  return odoSensor.value || odoSensor.odometer_value || '0';
});


// Car position for map center
const carPosition = computed(() => {
  if (!car.value || !car.value.lat || !car.value.lng) {
    return [mapConfig.center.lat, mapConfig.center.lng]; // Default to Morocco center if no car position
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

// Improved interpolation function inspired by MovingMarker
const interpolatePosition = (p1, p2, duration, elapsedTime) => {
  let k = elapsedTime / duration;
  k = Math.max(0, Math.min(1, k)); // Clamp between 0 and 1

  // Apply easing function for smoother animation
  const easeInOutCubic = k < 0.5
      ? 4 * k * k * k
      : 1 - Math.pow(-2 * k + 2, 3) / 2;

  return [
    p1[0] + easeInOutCubic * (p2[0] - p1[0]),
    p1[1] + easeInOutCubic * (p2[1] - p1[1])
  ];
};

// Enhanced animation function with better state management
const animateMarker = (startPos, endPos, duration = 3000) => {
  if (!carMarker.value?.leafletObject) return;

  // Stop any existing animation
  if (animationState.value.isRunning) {
    stopAnimation();
  }

  // Initialize animation state
  animationState.value = {
    isRunning: true,
    startTime: Date.now(),
    startTimestamp: 0,
    duration,
    startPos: [...startPos],
    endPos: [...endPos]
  };

  const animate = (timestamp) => {
    if (!animationState.value.isRunning) return;

    // Set start timestamp on first frame
    if (animationState.value.startTimestamp === 0) {
      animationState.value.startTimestamp = timestamp;
    }

    const elapsedTime = timestamp - animationState.value.startTimestamp;

    if (elapsedTime >= animationState.value.duration && carMarker.value) {
      // Animation complete
      carMarker?.value?.leafletObject?.setLatLng(animationState.value.endPos);
      animationState.value.isRunning = false;

      // Update map view after animation completes
      if (map.value && map.value.leafletObject) {
        map.value.leafletObject.setView(animationState.value.endPos, zoom.value);
      }

      return;
    }

    // Calculate interpolated position
    const currentPos = interpolatePosition(
        animationState.value.startPos,
        animationState.value.endPos,
        animationState.value.duration,
        elapsedTime
    );

    carMarker?.value?.leafletObject.setLatLng(currentPos);

    // Continue animation
    animationId.value = requestAnimationFrame(animate);
  };

  animationId.value = requestAnimationFrame(animate);
};

// Stop animation function
const stopAnimation = () => {
  if (animationId.value) {
    cancelAnimationFrame(animationId.value);
    animationId.value = null;
  }
  animationState.value.isRunning = false;
};

// Function to move marker to new position (similar to MovingMarker's moveTo)
const moveMarkerTo = (newPosition, duration = 3000) => {
  if (!carMarker.value?.leafletObject) return;

  const currentPos = carMarker.value.leafletObject.getLatLng();
  const startPos = [currentPos.lat, currentPos.lng];

  animateMarker(startPos, newPosition, duration);
};

// Watch for changes in car position and animate marker smoothly
watch(carPosition, (newPosition, oldPosition) => {
  if (carMarker.value && carMarker.value.leafletObject && newPosition && oldPosition) {
    const [newLat, newLng] = newPosition;
    const [oldLat, oldLng] = oldPosition;

    // Only animate if position actually changed and not currently animating to avoid conflicts
    if ((newLat !== oldLat || newLng !== oldLng) && !animationState.value.isRunning) {
      moveMarkerTo([newLat, newLng], 3000);
    }
  }
}, {deep: true});

// Clean up animation on component unmount
onUnmounted(() => {
  stopAnimation();
});

// Watch for changes in car data - removed setView call since it's now handled in animateMarker
watch(car, (newCar) => {
  // This watcher can be used for other car data changes if needed
}, {deep: true});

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
  background-color: #fff !important;
  color: #e53935 !important;
  border: none;
  border-radius: 4px;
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