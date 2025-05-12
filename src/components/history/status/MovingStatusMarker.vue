<template>
  <l-polyline
      v-if="polyline.length"
      :lat-lngs="polyline"
      color="#2dd36f"
      :weight="4"
  />
  <l-marker v-if="firstPoint" :lat-lng="firstPoint" />
  <l-marker v-if="lastPoint" :lat-lng="lastPoint" />
</template>

<script setup lang="ts">
import {LPolyline, LMarker} from '@vue-leaflet/vue-leaflet';
import {computed} from 'vue';

const props = defineProps({
  event: {type: Object, required: true}
});

const polyline = computed(() =>
    Array.isArray(props.event.items)
        ? props.event.items.map(item => [item.lat, item.lng])
        : []
);

const firstPoint = computed(() => polyline.value.length ? polyline.value[0] : null);
const lastPoint = computed(() => polyline.value.length ? polyline.value[polyline.value.length - 1] : null);
</script>

