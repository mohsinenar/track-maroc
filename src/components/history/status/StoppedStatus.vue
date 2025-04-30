<template>
  <div>
    <ion-item>
      <ion-icon :icon="stopOutline" slot="start" color="danger"></ion-icon>
      <ion-label>
        <h2>Arrêté</h2>
        <p>{{event.time}}</p>
      </ion-label>
      <ion-badge slot="end" color="danger">Arrêté</ion-badge>
    </ion-item>
    <ion-item v-if="getMovementTime()">
      <ion-icon :icon="timeOutline" slot="start" color="secondary"></ion-icon>
      <ion-label>
        <h2>Durée</h2>
        <p>{{ getMovementTime() }}</p>
      </ion-label>
    </ion-item>
  </div>
</template>

<script setup lang="ts">
import {IonBadge, IonIcon, IonItem, IonLabel} from '@ionic/vue';
import {stopOutline, timeOutline} from 'ionicons/icons';
import {defineProps} from 'vue';
import {format} from 'date-fns';
import {fr} from 'date-fns/locale';

const props = defineProps({
  event: {
    type: Object,
    required: true
  }
});

function getSensorValue(sensorId) {
  if (!props.event || !props.event.sensors_data || !Array.isArray(props.event.sensors_data)) {
    return null;
  }
  
  const sensor = props.event.sensors_data.find(s => s.id === sensorId);
  return sensor ? sensor.value : null;
}
function getMovementTime() {
  if (props.event && props.event.raw_time) {
    const date = new Date(props.event.raw_time);
    return format(date, 'dd MMMM yyyy à HH:mm:ss', { locale: fr });
  }
  return null;
}
</script>