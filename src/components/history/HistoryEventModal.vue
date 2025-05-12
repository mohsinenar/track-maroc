<template>
  <ion-modal :is-open="isOpen" @didDismiss="$emit('close')">
    <ion-header>
      <ion-toolbar>
        <ion-title>Détail de l'évènement</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="$emit('close')">Fermer</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div class="map-container">
        <l-map :zoom="16" style="height: 100%; width: 100%;" :center="[51.505, -0.09]" :use-global-leaflet="false">
          <l-tile-layer
              url="https://mt0.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}&s=Ga"
              layer-type="base"
              name="Imagerie satellite Google"
              key="Google Satellite Imagery"
          />
          <component :is="statusComponent" :event="event" />
        </l-map>
        {{ event }}
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import {IonButton, IonButtons, IonContent, IonHeader, IonModal, IonTitle, IonToolbar} from '@ionic/vue';
import {LMap, LTileLayer} from '@vue-leaflet/vue-leaflet';
import "leaflet/dist/leaflet.css";
import StoppedStatus from './status/StoppedStatusMarker.vue';
import MovingStatus from './status/MovingStatusMarker.vue';
import IdleStatus from './status/IdleStatusMarker.vue';
import NotificationStatus from './status/NotificationStatusMarker.vue';
import OfflineStatus from './status/OfflineStatusMarker.vue';
import {computed} from 'vue';

const props = defineProps({
  isOpen: Boolean,
  event: Object
});
const emit = defineEmits(['close']);

const statusComponent = computed(() => {
  switch (props.event?.status) {
    case 1:
      return MovingStatus;
    case 2:
      return StoppedStatus;
    case 3:
      return IdleStatus;
    case 4:
      return OfflineStatus;
    case 5:
      return NotificationStatus;
    default:
      return NotificationStatus;
  }
});

</script>
<style scoped>

.map-container {
  height: 100%;
}
</style>