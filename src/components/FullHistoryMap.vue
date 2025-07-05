<template>
  <l-map :zoom="mapZoom" ref="map" style="height: 100%; width: 100%;" :center="center" :use-global-leaflet="false"
         @ready="fitBounds">
    <l-tile-layer
        url="https://mt0.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}&s=Ga"
        layer-type="base"
        name="Imagerie satellite Google"
        key="Google Satellite Imagery"
    />
    <HistoryStatusMarker v-for="event in events" :event="event" :key="event.id"/>
  </l-map>
</template>

<script setup lang="ts">
import {onMounted, ref} from 'vue';
import {LMap, LTileLayer} from '@vue-leaflet/vue-leaflet';
import HistoryStatusMarker from './history/HistoryStatusMarker.vue';

const mapZoom = ref(6);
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


const getEventBounds = (event) => {
  const items = Array.isArray(event.items) ? event.items : [];
  let bounds: number[][] = [];
  if (items.length) {
    bounds = items.map((item: any) => [
      typeof item.lat === 'string' ? parseFloat(item.lat) : item.lat,
      typeof item.lng === 'string' ? parseFloat(item.lng) : item.lng
    ]);
  } else if (event.lat && event.lng) {
    bounds = [[
      typeof event.lat === 'string' ? parseFloat(event.lat) : event.lat,
      typeof event.lng === 'string' ? parseFloat(event.lng) : event.lng
    ]];
  }
  bounds = bounds.filter(point => Array.isArray(point) && point.length === 2 && 
    !isNaN(point[0]) && !isNaN(point[1]));
  return bounds;
};

onMounted(() => {
  setTimeout(() => {
    fitBounds();
  }, 100);
});

const fitBounds = () => {
  const allBounds = props.events.reduce((acc, event) => {
    const bounds = getEventBounds(event);
    if (bounds.length) {
      acc.push(...bounds);
    }
    return acc;
  }, []);

  if (allBounds.length) {
    map.value.leafletObject.flyToBounds(allBounds, {duration: 1});
  }
};

</script>
