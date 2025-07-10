<template>
  <ion-modal :is-open="isOpen" @didDismiss="$emit('close')">
    <ion-header>
      <ion-toolbar>
        <ion-title size="small">Détail de L' historique</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="$emit('close')">Fermer</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="map-container">
        <l-map 
          :key="`map-${isOpen}-${event.show || 'default'}`"
          :zoom="mapZoom" 
          ref="map" 
          style="height: 100%; width: 100%;" 
          :center="center" 
          :use-global-leaflet="false"
          @ready="fitAllPoints"
          :options="mapConfig.options"
        >
          <map-layers />
          <HistoryStatusMarker v-if="event" :event="event" />
        </l-map>
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { IonButton, IonButtons, IonContent, IonHeader, IonModal, IonTitle, IonToolbar, onIonViewWillEnter, useBackButton } from '@ionic/vue';
import { LMap } from '@vue-leaflet/vue-leaflet';
import { onMounted, ref, watch } from 'vue';
import MapLayers from '../MapLayers.vue';
import HistoryStatusMarker from './HistoryStatusMarker.vue';
import mapConfig from '@/config/mapConfig.ts';
const props = defineProps({
  isOpen: Boolean,
  event: Object
});
const emit = defineEmits(['close']);

const map = ref<any>(null);
const center = ref([mapConfig.center.lat, mapConfig.center.lng]); // Morocco center coordinates
const mapZoom = ref(mapConfig.zoom);

onMounted(() => {
  setTimeout(() => {
    fitAllPoints();
  }, 100);
});

onIonViewWillEnter(() => {
  useBackButton(10, () => {
    emit('close');
  });
});

watch(() => props.event, (newEvent) => {
    fitAllPoints();
}, { immediate: false });

const fitAllPoints = () => {
  if (!props.event || !map.value?.leafletObject) return;
  const items = Array.isArray(props.event.items) ? props.event.items : [];
  let bounds: number[][] = [];
  if (items.length) {
    bounds = items.map((item: any) => [
      typeof item.lat === 'string' ? parseFloat(item.lat) : item.lat,
      typeof item.lng === 'string' ? parseFloat(item.lng) : item.lng
    ]);
  } else if (props.event.lat && props.event.lng) {
    bounds = [[
      typeof props.event.lat === 'string' ? parseFloat(props.event.lat) : props.event.lat,
      typeof props.event.lng === 'string' ? parseFloat(props.event.lng) : props.event.lng
    ]];
  }
  
  // ensure all bounds are valid numbers
  bounds = bounds.filter(point => Array.isArray(point) && point.length === 2 && 
    !isNaN(point[0]) && !isNaN(point[1]));
    
  if (bounds.length === 0) {
    console.warn("No valid points to fit bounds for event:", props.event);
    return;
  }
  
  if (bounds.length === 1) {
    // Single point - set view to that point with a reasonable zoom
    map.value.leafletObject.setView(bounds[0], 16);
  } else {
    // Multiple points - fit bounds
    map.value.leafletObject.flyToBounds(bounds, { 
      padding: [20, 20],
      maxZoom: 16 
    });
  }
};


</script>

<style scoped>
.map-container {
  height: 100%;
  min-height: 400px;
  width: 100%;
  position: relative;
}

/* Ensure proper tile rendering */
:deep(.leaflet-container) {
  background: #f8f9fa;
}

:deep(.leaflet-tile) {
  pointer-events: auto;
}
</style>