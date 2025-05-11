<template>
  <div class="status-component offline">
    <ion-item>
      <ion-icon :icon="cloudOfflineOutline" slot="start" color="medium" class="status-icon"></ion-icon>
      <ion-label>
        <h3 class="status-title">Statut</h3>
        <p class="status-subtitle">Hors ligne</p>
      </ion-label>
      <ion-badge slot="end" color="medium" class="status-badge">Hors ligne</ion-badge>
    </ion-item>
    
    <ion-item v-if="event.distance !== null && event.distance !== undefined">
      <ion-icon :icon="navigateOutline" slot="start" color="primary" class="status-icon"></ion-icon>
      <ion-label>
        <h3 class="status-title">Dernière distance enregistrée</h3>
        <p class="status-subtitle">{{ event.distance }} km</p>
      </ion-label>
    </ion-item>
    
    <ion-item v-if="formatTime(event.raw_time)">
      <ion-icon :icon="timeOutline" slot="start" color="secondary" class="status-icon"></ion-icon>
      <ion-label>
        <h3 class="status-title">Dernière activité</h3>
        <p class="status-subtitle">{{ formatTime(event.raw_time) }}</p>
      </ion-label>
    </ion-item>
  </div>
</template>

<script setup lang="ts">
import {IonBadge, IonIcon, IonItem, IonLabel} from '@ionic/vue';
import {cloudOfflineOutline, navigateOutline, timeOutline} from 'ionicons/icons';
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