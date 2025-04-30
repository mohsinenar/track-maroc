<template>
  <div>
    <ion-item>
      <ion-icon :icon="notificationsOutline" slot="start" color="tertiary"></ion-icon>
      <ion-label>
        <p>{{ event.message }}</p>
        <p>{{ getNotificationTime() }}</p>
      </ion-label>
      <ion-badge slot="end" color="tertiary">Notification</ion-badge>
    </ion-item>

  </div>
</template>

<script setup lang="ts">
import {IonBadge, IonIcon, IonItem, IonLabel} from '@ionic/vue';
import {notificationsOutline} from 'ionicons/icons';
import {format} from 'date-fns';
import {fr} from 'date-fns/locale';

const props = defineProps({
  event: {
    type: Object,
    required: true
  }
});

function getNotificationTime() {
  if (props.event && props.event.raw_time) {
    const date = new Date(props.event.raw_time);
    return format(date, 'dd MMMM yyyy à HH:mm:ss', {locale: fr});
  }
  return null;
}
</script>