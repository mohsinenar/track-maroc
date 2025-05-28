<template>
  <ion-modal :is-open="isOpen" @didDismiss="$emit('close')">
    <ion-header>
      <ion-toolbar>
        <ion-title>Détail de L' historique</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="$emit('close')">Fermer</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div class="map-container">
        <l-map :zoom="mapZoom" ref="map" style="height: 100%; width: 100%;" :center="center" :use-global-leaflet="false" @ready="fitBounds">
          <l-tile-layer
            url="https://mt0.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}&s=Ga"
            layer-type="base"
            name="Imagerie satellite Google"
            key="Google Satellite Imagery"
          />
          <HistoryStatusMarker v-if="event" :event="event" />
        </l-map>
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { IonButton, IonButtons, IonContent, IonHeader, IonModal, IonTitle, IonToolbar } from '@ionic/vue';
import { LMap, LTileLayer } from '@vue-leaflet/vue-leaflet';
import "leaflet/dist/leaflet.css";
import { ref, watch, onMounted } from 'vue';
import HistoryStatusMarker from './HistoryStatusMarker.vue';

const props = defineProps({
  isOpen: Boolean,
  event: Object
});
const emit = defineEmits(['close']);

const map = ref(null);
const center = ref([31.7917, -7.0926]); // Morocco center coordinates
const mapZoom = ref(16);

const fitBounds = () => {
  if (!props.event) return;
  const status = props.event.status;
  const items = Array.isArray(props.event.items) ? props.event.items : [];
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

const fitAllPoints = () => {
  if (!props.event) return;
  const items = Array.isArray(props.event.items) ? props.event.items : [];
  let bounds = [];
  if (items.length) {
    bounds = items.map(item => [
      typeof item.lat === 'string' ? parseFloat(item.lat) : item.lat,
      typeof item.lng === 'string' ? parseFloat(item.lng) : item.lng
    ]);
  } else if (props.event.lat && props.event.lng) {
    bounds = [[
      typeof props.event.lat === 'string' ? parseFloat(props.event.lat) : props.event.lat,
      typeof props.event.lng === 'string' ? parseFloat(props.event.lng) : props.event.lng
    ]];
  }
  if (map.value && bounds.length) {
    if (bounds.length === 1) {
      map.value.leafletObject.setView(bounds[0], mapZoom.value, { animate: true, duration: 1 });
    } else {
      map.value.leafletObject.flyToBounds(bounds, { duration: 1 });
    }
  }
};

watch(() => props.event, () => {
  setTimeout(fitBounds, 300);
});

onMounted(() => {
  setTimeout(fitAllPoints, 300);
});
</script>

<style scoped>
.map-container {
  height: 100%;
}
</style>