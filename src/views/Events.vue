<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/" />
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
      
      <ion-grid>
        <ion-row>
          <ion-col size="12">
            <ion-card>
              <ion-card-content>
                <!-- Loading spinner -->
                <div v-if="loading" class="loading-container">
                  <ion-spinner name="crescent"></ion-spinner>
                  <p>Chargement des événements...</p>
                </div>

                <!-- Error message -->
                <ion-card v-else-if="error" class="error-card">
                  <ion-card-content class="ion-text-center">
                    <ion-icon :icon="alertCircleOutline" color="warning" size="large"></ion-icon>
                    <p>{{ error }}</p>
                    <ion-button @click="refreshEvents" fill="outline" color="warning">
                      Réessayer
                    </ion-button>
                  </ion-card-content>
                </ion-card>

                <!-- Events list -->
                <div v-else>
                  <ion-list>
                    <ion-item 
                      v-for="event in eventStore.events" 
                      :key="event.id" 
                      button
                      :class="getEventTypeClass(event.type)"
                      @click="openEventDetail(event)"
                      class="dense-item"
                    >
                      <ion-icon 
                        :icon="getEventIcon(event.type)" 
                        :color="getEventColor(event.type)"
                        slot="start"
                        size="small"
                      ></ion-icon>
                      <ion-label>
                        <div class="event-header">
                          <h3 class="device-name">{{ event.device_name || 'Véhicule inconnu' }}</h3>
                          <span class="event-badge" :class="getEventBadgeClass(event.type)">
                            {{ getEventTypeLabel(event.type) }}
                          </span>
                        </div>
                        <div class="event-info">
                          <span class="event-message">{{ event.name || event.message }}</span>
                          <div class="event-meta">
                            <span class="speed" v-if="event.speed">{{ event.speed }}km/h</span>
                            <span class="time">{{ formatEventTime(event.time) }}</span>
                          </div>
                        </div>
                      </ion-label>
                    </ion-item>
                  </ion-list>
                  <ion-card v-if="eventStore.events.length === 0" class="no-data-card">
                    <ion-card-content class="ion-text-center">
                      <ion-icon :icon="alertCircleOutline" color="medium" size="large"></ion-icon>
                      <p>Aucun événement trouvé.</p>
                    </ion-card-content>
                  </ion-card>
                </div>
              </ion-card-content>
            </ion-card>
          </ion-col>
        </ion-row>
      </ion-grid>
      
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
import { onMounted, ref } from 'vue';
import { useEventStore, type Event } from '@/stores/eventStore';
import EventDetailModal from '@/components/EventDetailModal.vue';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonButton,
  IonTitle,
  IonContent,
  IonRefresher,
  IonRefresherContent,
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
  IonIcon,
  IonBadge,
  IonSpinner
} from '@ionic/vue';
import { 
  alertCircleOutline, 
  speedometerOutline, 
  warningOutline, 
  informationCircleOutline,
  carOutline,
  locationOutline,
  refreshOutline
} from 'ionicons/icons';

const eventStore = useEventStore();
const { loading, error } = eventStore;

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

// Helper functions for event display
const getEventIcon = (type: string) => {
  switch (type) {
    case 'overspeed':
      return speedometerOutline;
    case 'geofence':
      return locationOutline;
    case 'engine':
      return carOutline;
    case 'warning':
      return warningOutline;
    default:
      return informationCircleOutline;
  }
};

const getEventColor = (type: string) => {
  switch (type) {
    case 'overspeed':
      return 'warning'; // Changed from 'danger' to 'warning'
    case 'geofence':
      return 'primary';
    case 'engine':
      return 'success';
    case 'warning':
      return 'medium';
    default:
      return 'medium';
  }
};

const getEventBadgeClass = (type: string) => {
  switch (type) {
    case 'overspeed':
      return 'badge-warning';
    case 'geofence':
      return 'badge-primary';
    case 'engine':
      return 'badge-success';
    case 'warning':
      return 'badge-medium';
    default:
      return 'badge-medium';
  }
};

const getEventTypeClass = (type: string) => {
  return `event-${type}`;
};

const getEventTypeLabel = (type: string) => {
  switch (type) {
    case 'overspeed':
      return 'Vitesse';
    case 'geofence':
      return 'Zone';
    case 'engine':
      return 'Moteur';
    case 'warning':
      return 'Alerte';
    default:
      return 'Info';
  }
};

const formatEventTime = (timeString: string) => {
  try {
    const date = new Date(timeString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      const minutes = Math.floor(diffInHours * 60);
      return `Il y a ${minutes} min`;
    } else if (diffInHours < 24) {
      const hours = Math.floor(diffInHours);
      return `Il y a ${hours}h`;
    } else {
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  } catch {
    return timeString;
  }
};

onMounted(() => {
  eventStore.fetchEvents();
});
</script>

<style scoped>
.no-data-card {
  margin-top: 16px;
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

.error-card {
  margin-top: 16px;
}

/* Dense item styling */
.dense-item {
  margin-bottom: 4px;
  border-radius: 8px;
  --inner-padding-top: 8px;
  --inner-padding-bottom: 8px;
  --inner-padding-start: 12px;
  --inner-padding-end: 12px;
  --background: var(--ion-color-light);
}

.event-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.device-name {
  font-size: 1em;
  font-weight: 600;
  margin: 0;
  color: var(--ion-color-dark);
}

.event-badge {
  font-size: 0.7em;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 2px 8px;
  border-radius: 12px;
  line-height: 1;
}

.badge-warning {
  background-color: rgba(var(--ion-color-warning-rgb), 0.2);
  color: var(--ion-color-warning-shade);
}

.badge-primary {
  background-color: rgba(var(--ion-color-primary-rgb), 0.2);
  color: var(--ion-color-primary-shade);
}

.badge-success {
  background-color: rgba(var(--ion-color-success-rgb), 0.2);
  color: var(--ion-color-success-shade);
}

.badge-medium {
  background-color: rgba(var(--ion-color-medium-rgb), 0.2);
  color: var(--ion-color-medium-shade);
}

.event-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.event-message {
  font-size: 0.85em;
  color: var(--ion-color-medium-shade);
  flex: 1;
  margin-right: 8px;
}

.event-meta {
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 0.8em;
}

.speed {
  font-weight: 600;
  color: var(--ion-color-warning-shade);
  background-color: rgba(var(--ion-color-warning-rgb), 0.1);
  padding: 2px 6px;
  border-radius: 4px;
}

.time {
  color: var(--ion-color-medium);
  font-size: 0.8em;
}

/* Remove type-specific backgrounds for cleaner look */
ion-item.event-overspeed,
ion-item.event-geofence,
ion-item.event-engine,
ion-item.event-warning {
  --background: var(--ion-color-light);
}

ion-item.event-overspeed:hover,
ion-item.event-geofence:hover,
ion-item.event-engine:hover,
ion-item.event-warning:hover {
  --background: var(--ion-color-light-shade);
}
</style>