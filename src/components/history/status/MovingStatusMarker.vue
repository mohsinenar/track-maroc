<template>
  <l-map :zoom="12" ref="map" style="height: 100%; width: 100%;" :center="center" :use-global-leaflet="false" @ready="fitBounds">
    <l-tile-layer
        url="https://mt0.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}&s=Ga"
        layer-type="base"
        name="Imagerie satellite Google"
        key="Google Satellite Imagery"
    />
    <l-polyline
        v-if="polyline.length"
        :lat-lngs="polyline"
        color="#2dd36f"
        :weight="4"
    />
    <l-marker v-if="firstPoint" :lat-lng="firstPoint" >
      <l-icon icon-url="assets/start.png" :icon-anchor="[13.5, 44]" />
    </l-marker>
    <l-marker v-if="lastPoint" :lat-lng="lastPoint" >
      <l-icon icon-url="assets/stop.png" :icon-anchor="[13.5, 44]" />
    </l-marker>
  </l-map>
</template>

<script setup lang="ts">
import {LPolyline, LMarker, LMap, LTileLayer, LIcon} from '@vue-leaflet/vue-leaflet';
import {computed, ref} from 'vue';
const center = ref([31.7917, -7.0926]); // Morocco center coordinates

const map = ref(null);
const props = defineProps({
  event: {type: Object, required: true}
});
const fitBounds = () => {
    if (map.value && polyline.value.length) {
        const bounds = polyline.value.map(item => [item[0], item[1]]);
        map.value.leafletObject.flyToBounds(bounds, {duration: 1});
    }
};

const polyline = computed(() =>
    Array.isArray(props.event.items)
        ? props.event.items.map(item => [item.lat, item.lng])
        : []
);

const firstPoint = computed(() => polyline.value.length ? polyline.value[0] : null);
const lastPoint = computed(() => polyline.value.length ? polyline.value[polyline.value.length - 1] : null);
</script>

