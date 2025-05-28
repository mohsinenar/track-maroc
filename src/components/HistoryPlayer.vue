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
      <template v-for="event in events" :key="event.show || event.lat + event.lng">
        <HistoryStatusMarker
          :event="event"
        />

      </template>
    </l-map>
    <div class="player-controls">
      <button @click="play" :disabled="playing">▶️</button>
      <button @click="pause" :disabled="!playing">⏸️</button>
      <button @click="reset">⏮️</button>
      <span class="player-progress">{{ currentIndex + 1 }}/{{ events.length }}</span>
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
import { ref, watch, computed, onUnmounted } from 'vue';
import { LMap, LTileLayer, LMarker, LIcon, LPolyline } from '@vue-leaflet/vue-leaflet';

import HistoryStatusMarker from '@/components/history/HistoryStatusMarker.vue';

const mapCenter = ref([31.7917, -7.0926]); // Morocco center coordinates

// Props: expects an array of events with lat/lng (and optionally timestamp)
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

function play() {
  console.log('play', props.events);
}

function pause() {
    console.log('pause');
}

function reset() {
  pause();
  currentIndex.value = 0;
}

watch(() => props.events, () => {
  reset();
}, { deep: true });

onUnmounted(() => {
  pause();
});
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
