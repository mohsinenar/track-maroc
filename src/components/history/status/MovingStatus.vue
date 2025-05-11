<template>
  <div class="status-component moving">
    <ion-item>
      <ion-icon :icon="carSportOutline" slot="start" color="success" class="status-icon"></ion-icon>
      <ion-label>
        <h3 class="status-title">En marche</h3>
        <p class="status-subtitle">{{ formatTime(event.raw_time) }}</p>
      </ion-label>
      <ion-badge slot="end" color="success" class="status-badge">En marche</ion-badge>
    </ion-item>

    <ion-item v-if="event.speed !== null && event.speed !== undefined">
      <ion-icon :icon="speedometerOutline" slot="start" color="primary" class="status-icon"></ion-icon>
      <ion-label>
        <h3 class="status-title">Vitesse</h3>
        <p class="status-subtitle">{{ event.speed }} km/h</p>
      </ion-label>
    </ion-item>

    <ion-item v-if="event.distance !== null && event.distance !== undefined">
      <ion-icon :icon="navigateOutline" slot="start" color="tertiary" class="status-icon"></ion-icon>
      <ion-label>
        <h3 class="status-title">Distance parcourue</h3>
        <p class="status-subtitle">{{ event.distance }} km</p>
      </ion-label>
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
import {carSportOutline, navigateOutline, speedometerOutline, timeOutline} from 'ionicons/icons';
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