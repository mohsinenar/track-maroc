<template>
  <div>
    <!-- Moving: polyline, start and stop markers -->
    <template v-if="status === 1 && polyline.length">
      <l-polyline :lat-lngs="polyline" color="#2dd36f" :weight="4" stroke-linecap="round" stroke />
      <template v-for="(item, index) in event.items" :key="index">
        <l-marker 
          v-if="index % 6 === 0"
          :lat-lng="[item.latitude, item.longitude]"
        >
          <l-icon 
            :icon-url="`assets/arrow-${roundToFive(item.course) || 0}.png`" 
            :icon-anchor="[20/2, 20/2]" 
            :icon-size="[20, 20]"
            :popup-anchor="[0, -12]"
          />
          <l-popup>Vitesse: {{ item.speed }} km/h</l-popup>
        </l-marker>
      </template>
    </template>
    <!-- Stopped: stop marker -->
    <template v-else-if="status === 2 && markerPosition">
      <l-marker :lat-lng="markerPosition">
        <l-icon icon-url="assets/ack.png" :icon-anchor="[13.5, 44]" :icon-size="[27, 44]" :popup-anchor="[0, -44]" />
        <l-popup>{{ eventMessage }}</l-popup>
      </l-marker>
    </template>
    <!-- Idle: idle marker -->
    <template v-else-if="status === 3 && markerPosition">
      <l-marker :lat-lng="markerPosition">
        <l-popup>{{ eventMessage }}</l-popup>
        <l-icon icon-url="assets/ack.png" :icon-anchor="[13.5, 44]" :icon-size="[27, 44]" :popup-anchor="[0, -44]" />
      </l-marker>
    </template>
    <!-- Offline: offline marker -->
    <template v-else-if="status === 4 && markerPosition">
      <l-marker :lat-lng="markerPosition">
        <l-icon icon-url="assets/ack.png" :icon-anchor="[13.5, 44]" :icon-size="[27, 44]" :popup-anchor="[0, -44]" />
        <l-popup>{{ eventMessage }}</l-popup>
      </l-marker>
    </template>
    <!-- Notification: notification marker -->
    <template v-else-if="status === 5 && markerPosition">
      <l-marker :lat-lng="markerPosition">
        <l-popup>{{ eventMessage }}</l-popup>
        <l-icon icon-url="assets/notification.png" :icon-anchor="[13.5, 40]" :icon-size="[27, 40]" :popup-anchor="[0, -41]" />
      </l-marker>
    </template>
    <!-- Default: notification marker -->
    <template v-else-if="markerPosition">
      <l-marker :lat-lng="markerPosition">
        <l-popup>{{ eventMessage }}</l-popup>
        <l-icon icon-url="assets/notification.png" :icon-anchor="[13.5, 40]" :icon-size="[27, 40]" :popup-anchor="[0, -41]" />
      </l-marker>
    </template>
  </div>
</template>

<script setup lang="ts">
import { LMarker, LIcon, LPolyline, LPopup } from '@vue-leaflet/vue-leaflet';
import { computed } from 'vue';
const props = defineProps({
  event: { type: Object, required: true }
});
function showDetails(event) {
  // Emit an event to the parent component to show details
  // You can customize this function as needed
  console.log('Event clicked:', event);
}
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

const roundToFive = (angle: number) => {
  if (typeof angle !== 'number' || isNaN(angle)) return 0;
  return Math.round(angle / 5) * 5;
};

const firstPoint = computed(() => polyline.value.length ? polyline.value[0] : null);
const lastPoint = computed(() => polyline.value.length ? polyline.value[polyline.value.length - 1] : null);
const eventMessage = computed(() => {
  const event = props.event;
  if (!event) return '';

  let message = '';

  switch (status.value) {
    case 1: // En mouvement
      message = 'En mouvement';
      if (event.startTime) {
        message += `\n- Début: ${new Date(event.startTime).toLocaleString('fr-FR')}`;
      }
      if (event.endTime) {
        message += `\n- Fin: ${new Date(event.endTime).toLocaleString('fr-FR')}`;
      }
      if (event.duration) {
        message += `\n- Durée: ${event.duration}`;
      }
      if (event.distance) {
        message += `\n- Distance: ${event.distance}`;
      }
      break;

    case 2: // Arrêté
      message = 'Arrêté';
      if (event.startTime) {
        message += `\n- Début: ${new Date(event.startTime).toLocaleString('fr-FR')}`;
      }
      if (event.endTime) {
        message += `\n- Fin: ${new Date(event.endTime).toLocaleString('fr-FR')}`;
      }
      if (event.duration) {
        message += `\n- Durée: ${event.duration}`;
      }
      break;

    case 3: // Inactif
      message = 'Inactif';
      if (event.startTime) {
        message += `\n- Début: ${new Date(event.startTime).toLocaleString('fr-FR')}`;
      }
      if (event.endTime) {
        message += `\n- Fin: ${new Date(event.endTime).toLocaleString('fr-FR')}`;
      }
      if (event.duration) {
        message += `\n- Durée: ${event.duration}`;
      }
      break;

    case 4: // Hors ligne
      message = 'Hors ligne';
      if (event.startTime) {
        message += `\n- Début: ${new Date(event.startTime).toLocaleString('fr-FR')}`;
      }
      if (event.endTime) {
        message += `\n- Fin: ${new Date(event.endTime).toLocaleString('fr-FR')}`;
      }
      break;

    case 5: // Notification
      message = 'Notification';
      if (event.startTime) {
        message += `\n- Heure: ${new Date(event.startTime).toLocaleString('fr-FR')}`;
      }
      if (event.message) {
        message += `\n- Détails: ${event.message}`;
      }
      break;

    default: // Inconnu
      message = 'Inconnu';
      if (event.startTime) {
        message += `\n- Heure: ${new Date(event.startTime).toLocaleString('fr-FR')}`;
      }
      break;
  }

  // Common fields for all event types
  if (event.address) {
    message += `\n- Localisation: ${event.address}`;
  }

  return message;
});
</script>
