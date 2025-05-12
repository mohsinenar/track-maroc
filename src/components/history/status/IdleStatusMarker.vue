<template>
  <l-marker v-if="markerPosition" :lat-lng="markerPosition" />
</template>

<script setup lang="ts">
import { LMarker } from '@vue-leaflet/vue-leaflet';
import { computed } from 'vue';
const props = defineProps({
  event: { type: Object, required: true }
});

const markerPosition = computed(() => {
  const item = props.event.items && props.event.items[0];
  if (!item) return null;
  // Ensure lat/lng are numbers
  const lat = typeof item.lat === 'string' ? parseFloat(item.lat) : item.lat;
  const lng = typeof item.lng === 'string' ? parseFloat(item.lng) : item.lng;
  if (isNaN(lat) || isNaN(lng)) return null;
  return [lat, lng];
});
</script>

