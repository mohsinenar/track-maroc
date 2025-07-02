<template>
  <div class="history-player-map-container">
    <l-map ref="mapRef" :zoom="zoom" :center="mapCenter" style="height: 100%; width: 100%;" :use-global-leaflet="false">
      <l-tile-layer url="https://mt0.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}&s=Ga" layer-type="base"
        name="Imagerie satellite Google" key="Google Satellite Imagery" />
      <!-- Polyline for the full path -->
      <l-polyline v-if="polyline.length > 1" :lat-lngs="polyline" color="#2dd36f" :weight="1" />
     
      <l-circle-marker ref="currentMarker" v-if="animatedLatLng" :lat-lng="animatedLatLng" :radius="5" color="blue"
        fill-color="red" :fill-opacity="0.7" />
    </l-map>
    <div class="player-controls">
      <IonButton @click="play" :disabled="playing" size="small" fill="clear" title="Play">
        <IonIcon :icon="playOutline" />
      </IonButton>
      <IonButton @click="pause" :disabled="!playing" size="small" fill="clear" title="Pause">
        <IonIcon :icon="pauseOutline" />
      </IonButton>
      <IonButton @click="reset" size="small" fill="clear" title="Reset">
        <IonIcon :icon="refreshOutline" />
      </IonButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, onUnmounted, onMounted } from 'vue';
import { IonButton, IonProgressBar, IonIcon, IonSegment, IonSegmentButton } from '@ionic/vue';
import { playOutline, pauseOutline, refreshOutline, speedometerOutline } from 'ionicons/icons';
import { LMap, LTileLayer, LCircleMarker, LPolyline, LMarker, LIcon } from '@vue-leaflet/vue-leaflet';

const mapCenter = ref([31.7917, -7.0926]); // Morocco center coordinates
const props = defineProps({
  events: {
    type: Array,
    required: true,
  }
});
const zoom = ref(16);
const mapRef = ref<any>(null);
const speed = ref(2); // 1x, 2x, 4x
const playing = ref(false);
const currentIndex = ref(0);
const intervalId = ref<number | null>(null);
const playZoom = 18;
let previousZoom = zoom.value;

// Compute the polyline (all points in order)
const polyline = computed(() => {
  const points: [number, number][] = [];
  for (const event of props.events) {
    if (Array.isArray(event.items) && event.items.length) {
      for (const item of event.items) {
        const lat = typeof item.lat === 'string' ? parseFloat(item.lat) : item.lat;
        const lng = typeof item.lng === 'string' ? parseFloat(item.lng) : item.lng;
        if (!isNaN(lat) && !isNaN(lng)) points.push([lat, lng]);
      }
    } else if (event.lat && event.lng) {
      const lat = typeof event.lat === 'string' ? parseFloat(event.lat) : event.lat;
      const lng = typeof event.lng === 'string' ? parseFloat(event.lng) : event.lng;
      if (!isNaN(lat) && !isNaN(lng)) points.push([lat, lng]);
    }
  }
  return points;
});

const startPoint = computed(() => polyline.value.length ? polyline.value[0] : null);
const endPoint = computed(() => polyline.value.length ? polyline.value[polyline.value.length - 1] : null);
const currentLatLng = computed(() => polyline.value[currentIndex.value] || null);
const currentMarker = ref<any>(null);
const animatedLatLng = ref<[number, number] | null>(null);
let animationFrameId: number | null = null;

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function animateToNextPoint() {
  if (currentIndex.value >= polyline.value.length - 1) {
    pause();
    return;
  }
  const start = polyline.value[currentIndex.value];
  const end = polyline.value[currentIndex.value + 1];
  const duration = 1000 / speed.value; // ms
  const startTime = performance.now();

  function step(now: number) {
    const elapsed = now - startTime;
    const t = Math.min(elapsed / duration, 1);
    animatedLatLng.value = [
      lerp(start[0], end[0], t),
      lerp(start[1], end[1], t)
    ];
    if (t < 1) {
      animationFrameId = requestAnimationFrame(step);
    } else {
      currentIndex.value++;
      if (currentIndex.value < polyline.value.length - 1 && playing.value) {
        animateToNextPoint();
      } else {
        animatedLatLng.value = polyline.value[currentIndex.value];
        pause();
      }
    }
  }
  animationFrameId = requestAnimationFrame(step);
}

function play() {
  if (playing.value) return;
  playing.value = true;
  if (currentIndex.value >= polyline.value.length - 1) {
    currentIndex.value = 0;
  }
  animateToNextPoint();
}

function pause() {
  playing.value = false;
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
}

function reset() {
  pause();
  currentIndex.value = 0;
  animatedLatLng.value = polyline.value[0] || null;
}

function fitAllEventsBounds() {
  if (mapRef.value && mapRef.value.leafletObject && polyline.value.length) {
    if (polyline.value.length === 1) {
      mapRef.value.leafletObject.setView(polyline.value[0], zoom.value, { animate: true, duration: 3 });
    } else {
      mapRef.value.leafletObject.flyToBounds(polyline.value, { duration: 1 });
    }
  }
}

onMounted(() => {
  animatedLatLng.value = polyline.value[0] || null;
  setTimeout(fitAllEventsBounds, 300);
});

onUnmounted(() => {
  pause();
});

watch([playing, currentIndex], ([isPlaying]) => {
  if (!isPlaying) return;
  const latlng = currentLatLng.value;
  if (latlng && mapRef.value && mapRef.value.leafletObject) {
    previousZoom = mapRef.value.leafletObject.getZoom();
    mapRef.value.leafletObject.flyTo(latlng, playZoom, { duration: 2 });
  }
});

watch(playing, (isPlaying) => {
  if (!isPlaying && mapRef.value && mapRef.value.leafletObject) {
    setTimeout(() => {
      fitAllEventsBounds();
      zoom.value = previousZoom;
    }, 300);
  }
});

watch(() => props.events, () => {
  reset();
}, { deep: true });
</script>

<style scoped>
.history-player-map-container {
  width: 100vw;
  height: 100vh;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  position: fixed;
  top: 0;
  left: 0;
  background: #fff;
  z-index: 1000;
}

.player-controls {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(6, 0, 0, 0.9);
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  padding: 8px 16px;
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.player-progress {
  margin: 0 10px;
  font-size: 14px;
}

.progress-bar-container {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  width: 90vw;
  max-width: 600px;
  z-index: 1100;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 8px;
  padding: 2px 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.progress-count {
  font-size: 14px;
  color: #333;
}

.speed-control {
  display: flex;
  align-items: center;
}

.speed-label {
  font-size: 14px;
  color: #333;
  margin-right: 8px;
}

.speed-segment {
  --ion-color-selected: #3880ff;
  --ion-color-selected-rgb: 56, 128, 255;
  --ion-color-selected-contrast: #fff;
  --ion-color-default: #f4f5f8;
  --ion-color-default-rgb: 244, 245, 248;
  --ion-color-default-contrast: #000;
}

.custom-progress {
  height: 8px;
  border-radius: 4px;
}
</style>
