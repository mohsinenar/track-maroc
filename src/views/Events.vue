<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/" />
        </ion-buttons>
        <ion-title>Événements</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <ion-grid>
        <ion-row>
          <ion-col size="12">
            <ion-card>
              <ion-card-header>
                <ion-card-title>Liste des événements</ion-card-title>
              </ion-card-header>
              <ion-card-content>
                <ion-list>
                  <ion-item v-for="event in events" :key="event.id">
                    <ion-label>
                      <h2>{{ event.title }}</h2>
                      <p>{{ event.date }}</p>
                    </ion-label>
                  </ion-item>
                </ion-list>
                <ion-card v-if="events.length === 0" class="no-data-card">
                  <ion-card-content class="ion-text-center">
                    <ion-icon :icon="alertCircleOutline" color="medium" size="large"></ion-icon>
                    <p>Aucun événement trouvé.</p>
                  </ion-card-content>
                </ion-card>
              </ion-card-content>
            </ion-card>
          </ion-col>
        </ion-row>
      </ion-grid>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useEventStore } from '@/stores/eventStore';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonTitle,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonList,
  IonItem,
  IonLabel,
  IonIcon
} from '@ionic/vue';
import { alertCircleOutline } from 'ionicons/icons';

const eventStore = useEventStore();
const { events, loading, error, fetchEvents } = eventStore;

onMounted(() => {
  fetchEvents();
});
</script>

<style scoped>
.no-data-card {
  margin-top: 24px;
}
</style>