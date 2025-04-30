<template>
  <div>
    <ion-item>
      <ion-icon :icon="carSportOutline" slot="start" color="success"></ion-icon>
      <ion-label>
        <h2>En marche</h2>
        <p> {{ getMovementTime() }}</p>
      </ion-label>
      <ion-badge slot="end" color="success">En marche</ion-badge>
    </ion-item>

    <ion-item v-if="event.speed !== null && event.speed !== undefined">
      <ion-icon :icon="speedometerOutline" slot="start" color="primary"></ion-icon>
      <ion-label>
        <h2>Vitesse</h2>
        <p>{{ event.speed }} km/h</p>
      </ion-label>
    </ion-item>

    <ion-item v-if="event.distance !== null && event.distance !== undefined">
      <ion-icon :icon="navigateOutline" slot="start" color="tertiary"></ion-icon>
      <ion-label>
        <h2>Distance parcourue</h2>
        <p>{{ event.distance }} km</p>
      </ion-label>
    </ion-item>

    <ion-item v-if="getMovementTime()">
      <ion-icon :icon="timeOutline" slot="start" color="secondary"></ion-icon>
      <ion-label>
        <h2>Durée</h2>
        <p>{{event.time}}</p>
      </ion-label>
    </ion-item>
  </div>
</template>

<script setup lang="ts">
import {IonBadge, IonIcon, IonItem, IonLabel} from '@ionic/vue';
import {carSportOutline, navigateOutline, speedometerOutline, timeOutline} from 'ionicons/icons';
import {defineProps} from 'vue';
import {format} from 'date-fns';
import {fr} from 'date-fns/locale';

const props = defineProps({
  event: {
    type: Object,
    required: true
  }
});

function getMovementTime() {
  if (props.event && props.event.raw_time) {
    const date = new Date(props.event.raw_time);
    return format(date, 'dd MMMM yyyy à HH:mm:ss', {locale: fr});
  }
  return null;
}
</script>