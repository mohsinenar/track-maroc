<template>
  <div>
    <!-- Moving: polyline, start and stop markers -->
    <template v-if="status === 1 && polyline.length">
      <l-polyline :lat-lngs="polyline" color="#2dd36f" :weight="4" />
      <l-marker v-if="firstPoint" :lat-lng="firstPoint">
        <l-icon icon-url="assets/online.png" :icon-anchor="[13.5, 44]" :icon-size="[27, 44]" />
      </l-marker>
      <l-marker v-if="lastPoint" :lat-lng="lastPoint">
        <l-icon icon-url="assets/offline.png" :icon-anchor="[13.5, 44]" :icon-size="[27, 44]" />
      </l-marker>
    </template>
    <!-- Stopped: stop marker -->
    <template v-else-if="status === 2 && markerPosition">
      <l-marker :lat-lng="markerPosition">
        <l-icon icon-url="assets/offline.png" :icon-anchor="[13.5, 44]" :icon-size="[27, 44]" />
      </l-marker>
    </template>
    <!-- Idle: idle marker -->
    <template v-else-if="status === 3 && markerPosition">
      <l-marker :lat-lng="markerPosition">
        <l-icon icon-url="assets/ack.png" :icon-anchor="[13.5, 44]" :icon-size="[27, 44]" />
      </l-marker>
    </template>
    <!-- Offline: offline marker -->
    <template v-else-if="status === 4 && markerPosition">
      <l-marker :lat-lng="markerPosition">
        <l-icon icon-url="assets/offline.png" :icon-anchor="[13.5, 44]" :icon-size="[27, 44]" />
      </l-marker>
    </template>
    <!-- Notification: notification marker -->
    <template v-else-if="status === 5 && markerPosition">
      <l-marker :lat-lng="markerPosition">
        <l-icon icon-url="assets/notification.png" :icon-anchor="[13.5, 44]" :icon-size="[27, 44]" />
      </l-marker>
    </template>
    <!-- Default: notification marker -->
    <template v-else-if="markerPosition">
      <l-marker :lat-lng="markerPosition">
        <l-icon icon-url="assets/notification.png" :icon-anchor="[13.5, 44]" :icon-size="[27, 44]" />
      </l-marker>
    </template>
  </div>
</template>

<script setup lang="ts">
import { LMarker, LIcon, LPolyline } from '@vue-leaflet/vue-leaflet';
import { computed } from 'vue';
const props = defineProps({
  event: { type: Object, required: true }
});
const status = computed(() => props.event?.status);
const items = computed(() => Array.isArray(props.event?.items) ? props.event.items : []);
const markerPosition = computed(() => {
  const item = items.value[0];
  if (!item) return null;
  const lat = typeof item.lat === 'string' ? parseFloat(item.lat) : item.lat;
  const lng = typeof item.lng === 'string' ? parseFloat(item.lng) : item.lng;
  if (isNaN(lat) || isNaN(lng)) return null;
  return [lat, lng];
});
const polyline = computed(() =>
  status.value === 1 && items.value.length
    ? items.value.map(item => [
      typeof item.lat === 'string' ? parseFloat(item.lat) : item.lat,
      typeof item.lng === 'string' ? parseFloat(item.lng) : item.lng
    ])
    : []
);
const firstPoint = computed(() => polyline.value.length ? polyline.value[0] : null);
const lastPoint = computed(() => polyline.value.length ? polyline.value[polyline.value.length - 1] : null);
</script>
