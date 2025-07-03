<template>
<l-map :zoom="mapZoom" ref="map" style="height: 100%; width: 100%;"  :center="center" :use-global-leaflet="false"  @ready="fitBounds">
          <l-tile-layer
            url="https://mt0.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}&s=Ga"
            layer-type="base"
            name="Imagerie satellite Google"
            key="Google Satellite Imagery"
                />
                <HistoryStatusMarker  v-for="event in events" :event="event" :key="event.id" />
        </l-map>
</template>

<script setup lang="ts">
import {computed, onMounted, ref} from 'vue';
import { LIcon, LMap, LMarker, LPolyline, LTileLayer, LTooltip } from '@vue-leaflet/vue-leaflet';
import HistoryStatusMarker from './history/HistoryStatusMarker.vue';

const mapZoom = ref(16);
const center = ref([31.7917, -7.0926]); // Morocco center coordinates
const map = ref(null);
const props = defineProps({
  events: {
    type: Array,
    default: () => []
  },
  carId: {
    type: String,
    default: ''
  }
});

const fitBounds = () => {
  const event = props.events[0];
  if (!event) return;
  const status = event.status;
  const items = Array.isArray(event.items) ? event.items : [];
  if (status === 1 && items.length) {
    // Moving: fit to polyline
    const bounds = items.map(item => [
      typeof item.lat === 'string' ? parseFloat(item.lat) : item.lat,
      typeof item.lng === 'string' ? parseFloat(item.lng) : item.lng
    ]);
    if (map.value && bounds.length) {
      map.value.leafletObject.flyToBounds(bounds, { duration: 1 });
    }
  } else if (items[0]) {
    // Other: center on first marker
    const lat = typeof items[0].lat === 'string' ? parseFloat(items[0].lat) : items[0].lat;
    const lng = typeof items[0].lng === 'string' ? parseFloat(items[0].lng) : items[0].lng;
    if (!isNaN(lat) && !isNaN(lng) && map.value) {
      map.value.leafletObject.panTo([lat, lng], { duration: 1 });
    }
  }
};

</script>
