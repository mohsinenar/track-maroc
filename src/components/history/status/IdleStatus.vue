<template>
  <ion-card class="status-card">
    <div class="card-header">
      <div class="header-content">
        <ion-icon :icon="pauseCircleOutline" color="warning" class="status-icon"></ion-icon>
        <div class="header-text">
          <h3 class="status-title">En parking</h3>
          <p class="status-subtitle">{{ formatTime(event.raw_time) }}</p>
        </div>
      </div>
      <ion-badge color="warning" class="status-badge">En parking</ion-badge>
    </div>
    
    <div class="card-content" v-if="event.time">
      <div class="status-row">
        <div class="status-label">
          <ion-icon :icon="timeOutline" color="secondary" class="status-icon"></ion-icon>
          <span>Durée</span>
        </div>
        <span class="status-value">{{ event.time }}</span>
      </div>
    </div>
  </ion-card>
</template>

<script setup lang="ts">
import { IonBadge, IonIcon, IonCard } from '@ionic/vue';
import { pauseCircleOutline, timeOutline } from 'ionicons/icons';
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
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.header-content {
  display: flex;
  align-items: center;
}

.header-text {
  margin-left: 8px;
}

.card-content {
  padding: 8px 12px;
}

.status-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.status-row:last-child {
  margin-bottom: 0;
}

.status-label {
  display: flex;
  align-items: center;
  font-size: 12px;
  font-weight: 500;
}

.status-value {
  font-size: 12px;
}

.status-icon {
  font-size: 14px;
  margin-right: 6px;
}

.status-title {
  font-size: 13px;
  font-weight: 500;
  margin: 0;
}

.status-subtitle {
  font-size: 11px;
  color: var(--ion-color-medium);
  margin: 0;
}

.status-badge {
  font-size: 9px;
  padding: 3px 6px;
  height: auto;
}
</style>