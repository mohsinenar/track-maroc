<template>
  <ion-item-group class="history-item-marker">
    <component :is="statusMarkerComponent" :event="item" class="marker-status-component" />
  </ion-item-group>
</template>

<script setup lang="ts">
import { IonItemGroup } from '@ionic/vue';
import { computed } from 'vue';
import StoppedStatusMarker from './status/StoppedStatusMarker.vue';
import MovingStatusMarker from './status/MovingStatusMarker.vue';
import IdleStatusMarker from './status/IdleStatusMarker.vue';
import NotificationStatusMarker from './status/NotificationStatusMarker.vue';
import OfflineStatusMarker from './status/OfflineStatusMarker.vue';

const props = defineProps({
  item: {
    type: Object,
    required: true
  }
});

const statusMarkerComponent = computed(() => {
  switch (props.item.status) {
    case 1:
      return MovingStatusMarker;
    case 2:
      return StoppedStatusMarker;
    case 3:
      return IdleStatusMarker;
    case 4:
      return OfflineStatusMarker;
    case 5:
      return NotificationStatusMarker;
    default:
      return NotificationStatusMarker;
  }
});
</script>

<style scoped>
.history-item-marker {
  /* No card styling, just for marker popup/tooltip */
  background: transparent;
  box-shadow: none;
  border: none;
  padding: 0;
}
.marker-status-component {
  width: 32px;
  height: 32px;
}
</style>
