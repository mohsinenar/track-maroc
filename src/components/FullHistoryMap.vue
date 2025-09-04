<template>
  <l-map :zoom="mapZoom" :options="mapConfig.options" ref="map" style="height: 100%; width: 100%;" :center="center" :use-global-leaflet="false"
         @ready="fitBounds">
    <map-layers />

    <!-- history markers -->
      <HistoryStatusMarker v-for="event in events" :event="event" :key="event.id"/>
    <!-- starting marker -->
    <l-marker  :lat-lng="firstPoint">
        <l-icon icon-url="assets/start-point.png" :icon-anchor="[25, 25]" :icon-size="[44, 44]" />
        <l-popup>Debut de trajet</l-popup>
    </l-marker>

    <!-- ending marker -->
    <l-marker :lat-lng="lastPoint">
        <l-icon icon-url="assets/end-point.png" :icon-anchor="[25, 25]" :icon-size="[44, 44]" />
        <l-popup>Fin de trajet</l-popup>
    </l-marker>
  </l-map>
</template>

<script setup lang="ts">
import {onMounted, ref, computed} from 'vue';
import {LMap,LMarker,LIcon,LPopup} from '@vue-leaflet/vue-leaflet';
import MapLayers from './MapLayers.vue';
import HistoryStatusMarker from './history/HistoryStatusMarker.vue';
import mapConfig from '@/config/mapConfig.ts';
const mapZoom =  ref(mapConfig.zoom);
const center = ref([mapConfig.center.lat, mapConfig.center.lng]); // Morocco center coordinates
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


const firstPoint  = computed(() => {
  return props.events[0].items.length ? [
    props.events[0].items[0].latitude,
    props.events[0].items[0].longitude
  ] : null;
});

const lastPoint = computed(() => {
  return props.events[props.events.length - 1].items.length ? [
    props.events[props.events.length - 1].items[props.events[props.events.length - 1].items.length - 1].latitude,
    props.events[props.events.length - 1].items[props.events[props.events.length - 1].items.length - 1].longitude
  ] : null;
});
</script>

