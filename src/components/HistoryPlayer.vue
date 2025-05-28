<template>
  <div class="history-player-map-container">
    <l-map
      ref="mapRef"
      :zoom="zoom"
      :center="mapCenter"
      style="height: 350px; width: 100%;"
      :use-global-leaflet="false"
    >
      <l-tile-layer
        url="https://mt0.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}&s=Ga"
        layer-type="base"
        name="Imagerie satellite Google"
        key="Google Satellite Imagery"
      />
      <!-- Polyline for the full path -->
      <l-polyline v-if="polyline.length > 1" :lat-lngs="polyline" color="#2dd36f" :weight="4" />
      <!-- Start marker -->
      <l-marker v-if="startPoint" :lat-lng="startPoint">
        <l-icon icon-url="assets/start.png" :icon-anchor="[13.5, 44]" />
      </l-marker>
      <!-- Stop marker -->
      <l-marker v-if="endPoint" :lat-lng="endPoint">
        <l-icon icon-url="assets/stop.png" :icon-anchor="[13.5, 44]" />
      </l-marker>
      <!-- Animated moving marker (red circle) -->
      <l-circle-marker
        v-if="currentLatLng"
        :lat-lng="currentLatLng"
        :radius="12"
        color="red"
        fill-color="red"
        :fill-opacity="0.7"
      />
    </l-map>
    <div class="player-controls">
      <button @click="play" :disabled="playing">▶️</button>
      <button @click="pause" :disabled="!playing">⏸️</button>
      <button @click="reset">⏮️</button>
      <span class="player-progress">{{ currentIndex + 1 }}/{{ polyline.length }}</span>
      <label style="margin-left: 10px;">
        Speed:
        <select v-model="speed">
          <option :value="1">1x</option>
          <option :value="2">2x</option>
          <option :value="4">4x</option>
        </select>
      </label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, onUnmounted, onMounted } from 'vue';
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
const speed = ref(1); // 1x, 2x, 4x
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

function play() {
  if (playing.value) return;
  playing.value = true;
  intervalId.value = setInterval(() => {
    if (currentIndex.value < polyline.value.length - 1) {
      currentIndex.value++;
    } else {
      pause();
    }
  }, 1000 / speed.value);
}

function pause() {
  playing.value = false;
  if (intervalId.value) {
    clearInterval(intervalId.value);
    intervalId.value = null;
  }
}

function reset() {
  pause();
  currentIndex.value = 0;
}

function fitAllEventsBounds() {
  if (mapRef.value && mapRef.value.leafletObject && polyline.value.length) {
    if (polyline.value.length === 1) {
      mapRef.value.leafletObject.setView(polyline.value[0], zoom.value, { animate: true, duration: 1 });
    } else {
      mapRef.value.leafletObject.flyToBounds(polyline.value, { duration: 1 });
    }
  }
}

onMounted(() => {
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
    mapRef.value.leafletObject.flyTo(latlng, playZoom, { duration: 0.7 });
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
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
}
.player-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 10px;
  gap: 8px;
}
.player-progress {
  margin: 0 10px;
  font-size: 14px;
}
</style>
