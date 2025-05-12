<template>
  <ion-item-group class="history-item">
    <component :is="statusComponent" :event="item" class="compact-status"></component>
  </ion-item-group>
</template>

<script setup lang="ts">
import {IonIcon, IonItem, IonItemGroup} from '@ionic/vue';
import {format} from 'date-fns';
import {computed} from 'vue';

// Import status components
import StoppedStatus from './status/StoppedStatus.vue';
import MovingStatus from './status/MovingStatus.vue';
import IdleStatus from './status/IdleStatus.vue';
import NotificationStatus from './status/NotificationStatus.vue';
import OfflineStatus from './status/OfflineStatus.vue';

const props = defineProps({
  item: {
    type: Object,
    required: true
  }
});


const statusComponent = computed(() => {
  switch (props.item.status) {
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
.history-item {
  margin-bottom: 8px; /* Reduced from 16px */
  border-radius: 6px; /* Slightly smaller radius */
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08); /* Smaller shadow */
}

.header-item {
  --padding-start: 10px;
  --padding-end: 10px;
  --padding-top: 8px; /* Reduced padding */
  --padding-bottom: 6px;
  --background: var(--ion-color-light-shade);
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.car-info {
  display: flex;
  align-items: center;
}

.car-icon {
  margin-right: 4px; /* Smaller margin */
  font-size: 16px; /* Smaller icon */
}

.car-name {
  font-weight: bold;
  font-size: 14px; /* Smaller text */
}

.trip-date {
  display: flex;
  align-items: center;
  font-size: 12px; /* Reduced from 14px */
  color: var(--ion-color-medium);
}

.date-icon {
  margin-right: 3px; /* Smaller margin */
  font-size: 14px; /* Smaller icon */
}

.trip-details {
  --padding-start: 6px;
  --padding-end: 6px;
  --padding-top: 0;
  --padding-bottom: 0;
}

.detail-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 6px 0; /* Reduced padding */
}

.detail-item ion-icon {
  font-size: 16px; /* Smaller icon */
  color: var(--ion-color-primary);
  margin-bottom: 2px; /* Reduced margin */
}

.detail-value {
  font-weight: bold;
  font-size: 12px; /* Smaller text */
}

.detail-label {
  font-size: 10px; /* Smaller text */
  color: var(--ion-color-medium);
}

.trip-status {
  --padding-start: 10px;
  --padding-end: 10px;
  --padding-top: 0;
  --padding-bottom: 6px;
  display: flex;
  justify-content: flex-end;
}

/* Style for compact status display in history item */
.compact-status {
  width: 100%;
}

/* Make the status components more compact in the history item view */
.compact-status :deep(ion-item) {
  --min-height: 24px; /* Reduced from 30px */
  font-size: 0.8em; /* Smaller font */
  --padding-top: 2px;
  --padding-bottom: 2px;
}

.compact-status :deep(ion-item:not(:first-child)) {
  display: block; /* Show all items, not just the first one */
  border-top: 1px solid rgba(0, 0, 0, 0.05); /* Add a subtle separator */
  margin-top: 2px;
}
</style>