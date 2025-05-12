<template>
  <ion-card class="status-card">
    <div class="card-header">
      <div class="header-content">
        <ion-icon :icon="notificationsOutline" color="tertiary" class="status-icon"></ion-icon>
        <div class="header-text">
          <h3 class="status-title">Notification</h3>
          <p class="status-subtitle">{{ event.message }}</p>
          <p class="status-time">{{ formatTime(event.raw_time) }}</p>
        </div>
      </div>
      <ion-badge color="tertiary" class="status-badge">Notification</ion-badge>
    </div>
  </ion-card>
</template>

<script setup lang="ts">
import { IonBadge, IonIcon, IonCard } from '@ionic/vue';
import { notificationsOutline } from 'ionicons/icons';
import { formatTime } from '../../../utils/dateUtils';

const props = defineProps({
  event: {
    type: Object,
    required: true
  }
});
</script>

<style scoped>
.status-card {
  margin: 0;
  border-radius: 8px;
  padding: 0;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
}

.header-content {
  display: flex;
  align-items: center;
}

.header-text {
  margin-left: 8px;
}

.status-icon {
  font-size: 14px;
  margin-right: 6px;
}

.status-title {
  font-size: 13px;
  font-weight: 500;
  margin: 0;
  margin-bottom: 2px;
}

.status-subtitle {
  font-size: 11px;
  color: var(--ion-color-dark);
  margin: 0;
}

.status-time {
  font-size: 10px;
  color: var(--ion-color-medium);
  margin: 0;
  margin-top: 2px;
}

.status-badge {
  font-size: 9px;
  padding: 3px 6px;
  height: auto;
}
</style>