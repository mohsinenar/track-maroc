<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/"/>
        </ion-buttons>
        <ion-title size="small">Événements</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="refreshEvents" :disabled="loading">
            <ion-icon :icon="refreshOutline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh($event)">
        <ion-refresher-content
            pulling-icon="chevron-down-circle-outline"
            pulling-text="Tirez pour actualiser"
            refreshing-spinner="crescent"
            refreshing-text="Actualisation...">
        </ion-refresher-content>
      </ion-refresher>

      <!-- Loading spinner -->
      <div v-if="loading" class="loading-container">
        <ion-spinner name="crescent"></ion-spinner>
        <p>Chargement des événements...</p>
      </div>

      <!-- Error message -->
      <div v-else-if="error" class="error-container">
        <ion-icon :icon="alertCircleOutline" color="warning" size="large"></ion-icon>
        <p>{{ error }}</p>
        <ion-button @click="refreshEvents" fill="outline" color="warning">
          Réessayer
        </ion-button>
      </div>

      <!-- Events list -->
      <ion-list v-else lines="full">
        <ion-item
            v-for="event in eventStore.events"
            :key="event.id"
            @click="openEventDetail(event)"
        >
          <ion-icon
              :icon="alertCircleOutline"
              slot="start"
              color="primary"
          ></ion-icon>
          <ion-label>
            <h2>{{ event.device_name || 'Véhicule inconnu' }}</h2>
            <p class="car-detail">{{ event.message }} - {{ formatEventDate(event.time) }}</p>
          </ion-label>
          <ion-icon
            :icon="locationOutline"
            slot="end"
            color="medium"
          ></ion-icon>
        </ion-item>

        <!-- No events message -->
        <div v-if="eventStore.events.length === 0" class="no-data-container">
          <ion-icon :icon="alertCircleOutline" color="medium" size="large"></ion-icon>
          <p>Aucun événement trouvé.</p>
        </div>
      </ion-list>

      <!-- Event Detail Modal -->
      <EventDetailModal
          :is-open="isModalOpen"
          :event="selectedEvent"
          @close="closeEventDetail"
      />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {onMounted, ref} from 'vue';
import {type Event, useEventStore} from '@/stores/eventStore';
import EventDetailModal from '@/components/EventDetailModal.vue';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonTitle,
  IonToolbar
} from '@ionic/vue';
import {alertCircleOutline, locationOutline, refreshOutline} from 'ionicons/icons';

const eventStore = useEventStore();
const {loading, error} = eventStore;

// Modal state
const isModalOpen = ref(false);
const selectedEvent = ref<Event | null>(null);

// Modal functions
const openEventDetail = (event: Event) => {
  selectedEvent.value = event;
  isModalOpen.value = true;
};

const closeEventDetail = () => {
  isModalOpen.value = false;
  selectedEvent.value = null;
};

// Refresh events
const refreshEvents = () => {
  eventStore.fetchEvents();
};

// Handle pull-to-refresh
const handleRefresh = async (event: any) => {
  await eventStore.fetchEvents();
  event.target.complete();
};

// Helper function for date formatting
const formatEventDate = (timeString: string) => {
  try {
    const date = new Date(timeString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return timeString;
  }
};

onMounted(() => {
  eventStore.fetchEvents();
});
</script>

<style scoped>
.car-detail {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 0.8em;
  color: #444;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  gap: 12px;
}

.loading-container p {
  color: var(--ion-color-medium);
  margin: 0;
  font-size: 0.9em;
}

.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  gap: 12px;
  text-align: center;
}

.no-data-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  gap: 12px;
  text-align: center;
}
</style>