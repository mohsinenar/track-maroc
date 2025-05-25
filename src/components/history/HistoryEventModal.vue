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
        <component :is="statusComponent" :event="event" />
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