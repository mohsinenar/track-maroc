<template>
  <div class="compact-notification-status">
    <ion-item>
      <ion-icon :icon="notificationsOutline" slot="start" color="tertiary" class="status-icon"></ion-icon>
      <ion-label>
        <h3 class="status-title">Notification</h3>
        <p class="status-subtitle">{{ event.message }}</p>
        <p class="status-time">{{ getNotificationTime() }}</p>
      </ion-label>
      <ion-badge slot="end" color="tertiary" class="status-badge">Notification</ion-badge>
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

<style scoped>
.compact-notification-status ion-item {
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
  color: var(--ion-color-dark);
  margin-top: 0;
  margin-bottom: 0;
}

.status-time {
  font-size: 10px;
  color: var(--ion-color-medium);
  margin-top: 2px;
}

.status-badge {
  font-size: 9px;
  padding: 3px 6px;
  height: auto;
}
</style>