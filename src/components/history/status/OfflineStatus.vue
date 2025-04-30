<template>
  <div class="offline-status">
    <ion-item>
      <ion-icon :icon="cloudOfflineOutline" slot="start" color="medium"></ion-icon>
      <ion-label>
        <h2>Statut</h2>
        <p>Hors ligne</p>
      </ion-label>
      <ion-badge slot="end" color="medium">Hors ligne</ion-badge>
    </ion-item>
    
    <ion-item v-if="event.distance !== null && event.distance !== undefined">
      <ion-icon :icon="navigateOutline" slot="start" color="primary"></ion-icon>
      <ion-label>
        <h2>Dernière distance enregistrée</h2>
        <p>{{ event.distance }} km</p>
      </ion-label>
    </ion-item>
    
    <ion-item v-if="getLastSeenTime()">
      <ion-icon :icon="timeOutline" slot="start" color="secondary"></ion-icon>
      <ion-label>
        <h2>Dernière activité</h2>
        <p>{{ getLastSeenTime() }}</p>
      </ion-label>
    </ion-item>
  </div>
</template>

<script setup lang="ts">
import {IonBadge, IonIcon, IonItem, IonLabel} from '@ionic/vue';
import {cloudOfflineOutline, navigateOutline, timeOutline} from 'ionicons/icons';
import {defineProps} from 'vue';
import {format} from 'date-fns';
import {fr} from 'date-fns/locale';

const props = defineProps({
  event: {
    type: Object,
    required: true
  }
});

function getLastSeenTime() {
  if (props.event && props.event.raw_time) {
    const date = new Date(props.event.raw_time);
    return format(date, 'dd MMMM yyyy à HH:mm:ss', { locale: fr });
  }
  return null;
}
</script>