<template>
  <l-map :zoom="16" ref="map" style="height: 100%; width: 100%;" :center="center" :use-global-leaflet="false" @ready="fitBounds">
    <l-tile-layer
        url="https://mt0.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}&s=Ga"
        layer-type="base"
        name="Imagerie satellite Google"
        key="Google Satellite Imagery"
    />
    <l-marker v-if="markerPosition" :lat-lng="markerPosition" >
      <l-icon icon-url="assets/stop.png" :icon-anchor="[13.5, 44]" />
    </l-marker>
  </l-map>
</template>

<script setup lang="ts">
import {LMap, LMarker, LIcon, LPopup, LTileLayer} from '@vue-leaflet/vue-leaflet';
import { computed, ref } from 'vue';
const props = defineProps({
  event: { type: Object, required: true }
});
const map = ref(null);
const center = ref([31.7917, -7.0926]); // Morocco center coordinates
const fitBounds = () => {
    if (map.value && markerPosition.value) {
        map.value.leafletObject.panTo(markerPosition.value, {duration: 1});
    }
};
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

