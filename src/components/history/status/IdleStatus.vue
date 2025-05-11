<template>
  <div class="status-component idle">
    <ion-item>
      <ion-icon :icon="pauseCircleOutline" slot="start" color="warning" class="status-icon"></ion-icon>
      <ion-label>
        <h3 class="status-title">En parking</h3>
        <p class="status-subtitle">{{ formatTime(event.raw_time) }}</p>
      </ion-label>
      <ion-badge slot="end" color="warning" class="status-badge">En parking</ion-badge>
    </ion-item>
    <ion-item v-if="event.time">
      <ion-icon :icon="timeOutline" slot="start" color="secondary" class="status-icon"></ion-icon>
      <ion-label>
        <h3 class="status-title">Durée</h3>
        <p class="status-subtitle">{{event.time}}</p>
      </ion-label>
    </ion-item>
  </div>
</template>

<script setup lang="ts">
import {IonBadge, IonIcon, IonItem, IonLabel} from '@ionic/vue';
import {pauseCircleOutline, timeOutline} from 'ionicons/icons';
import {formatTime} from '../../../utils/dateUtils';

const props = defineProps({
  event: {
    type: Object,
    required: true
  }
});
</script>

<style scoped>
.status-component ion-item {
  --min-height: 36px;
}

.status-icon {
  font-size: 16px;
  margin-inline-end: 8px;
}

.status-title {
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 1px;
}

.status-subtitle {
  font-size: 11px;
  color: var(--ion-color-medium);
  margin-top: 0;
}

.status-badge {
  font-size: 9px;
  padding: 3px 6px;
  height: auto;
}
</style>