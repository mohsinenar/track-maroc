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

const props = defineProps({
  item: {
    type: Object,
    required: true
  }
});

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return format(date, 'MMM dd, yyyy');
};

const formatTime = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return format(date, 'HH:mm');
};

const formatDuration = (seconds) => {
  if (!seconds) return '0m';
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else {
    return `${minutes}m`;
  }
};

// Compute the status component based on item.status
const statusComponent = computed(() => {
  switch (props.item.status) {
    case 1: 
      return MovingStatus;
    case 2:
      return StoppedStatus;
    case 3: // Moving
      return IdleStatus;
    case 4: // Idle
      return IdleStatus;
    case 5: // Offline
      return NotificationStatus;
    default:
      return NotificationStatus; // Default fallback
  }
});
</script>

<style scoped>
.history-item {
  margin-bottom: 16px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-item {
  --padding-start: 12px;
  --padding-end: 12px;
  --padding-top: 12px;
  --padding-bottom: 8px;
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
  margin-right: 6px;
  font-size: 18px;
}

.car-name {
  font-weight: bold;
}

.trip-date {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: var(--ion-color-medium);
}

.date-icon {
  margin-right: 4px;
  font-size: 16px;
}

.trip-details {
  --padding-start: 8px;
  --padding-end: 8px;
  --padding-top: 0;
  --padding-bottom: 0;
}

.detail-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 0;
}

.detail-item ion-icon {
  font-size: 20px;
  color: var(--ion-color-primary);
  margin-bottom: 4px;
}

.detail-value {
  font-weight: bold;
  font-size: 14px;
}

.detail-label {
  font-size: 12px;
  color: var(--ion-color-medium);
}

.trip-status {
  --padding-start: 12px;
  --padding-end: 12px;
  --padding-top: 0;
  --padding-bottom: 8px;
  display: flex;
  justify-content: flex-end;
}

/* Style for compact status display in history item */
.compact-status {
  width: 100%;
}

/* Make the status components more compact in the history item view */
.compact-status :deep(ion-item) {
  --min-height: 30px;
  font-size: 0.9em;
}


</style>