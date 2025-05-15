<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button></ion-menu-button>
        </ion-buttons>
        <ion-title>Véhicules</ion-title>
      </ion-toolbar>
      <ion-toolbar>
        <ion-searchbar @input="onSearchInput" placeholder="Rechercher par nom de véhicule..." :debounce="300"/>
      </ion-toolbar>
      <ion-toolbar>
        <ion-segment v-model="statusFilter" value="all" scrollable>
          <ion-segment-button value="all">
            <ion-icon :icon="carOutline" style="color: #92949c;"/>
            <ion-label>Tous</ion-label>
          </ion-segment-button>
          <ion-segment-button value="online">
            <ion-icon :icon="carSportOutline" style="color: #2dd36f;"/>
            <ion-label>En marche</ion-label>
          </ion-segment-button>
          <ion-segment-button value="ack">
            <ion-icon :icon="pauseCircleOutline" style="color: #ffc409;"/>
            <ion-label>En parking</ion-label>
          </ion-segment-button>
          <ion-segment-button value="offline">
            <ion-icon :icon="powerOutline" style="color: #eb445a;"/>
            <ion-label>Arrêté</ion-label>
          </ion-segment-button>
        </ion-segment>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <ion-list class="car-list sleek-list">
        <template v-for="(group, gIdx) in filteredGroups" :key="group.id || gIdx">
          <ion-item v-for="(car, cIdx) in group.items" :key="car.id || cIdx" class="sleek-car-card"
                    @click="openCarModal(car)">
            <div class="car-status-bar" :style="{ background: getStatusColor(car.online) }"></div>
            <div class="car-card-content">
              <div class="car-card-header">
                <span class="car-name">{{ car.name || car.title }}</span>
                <ion-icon :icon="getStatusIcon(car.online)" class="car-status-icon"
                          :style="{ color: getStatusColor(car.online) }"/>
                <span class="car-status-label"
                      :style="{ color: getStatusColor(car.online) }">{{ getStatusLabel(car.online) }}</span>
              </div>
              <div class="car-card-details">
                <div class="car-detail">
                  <ion-icon :icon="speedometer" class="car-detail-icon"/>
                  <span :class="['car-speed', getSpeedClass(car.speed)]">{{ car.speed }} km/h</span>
                </div>
                <div class="car-detail" v-if="car.address && car.address !== '-' ">
                  <ion-icon :icon="locationOutline" class="car-detail-icon"/>
                  <span class="car-address">{{ car.address && car.address !== '-' ? car.address : '-' }}</span>
                </div>
                <div class="car-detail" v-if="car.stop_duration && car.stop_duration !== '0s' && car.speed == '0'">
                  <ion-icon :icon="stopSharp" class="car-detail-icon"/>
                  <span class="car-address">{{ car.stop_duration && car.stop_duration !== '0s' ? car.stop_duration : '-' }}</span>
                </div>
                <div class="car-detail" v-else>
                  <ion-icon :icon="playSharp" class="car-detail-icon"/>
                  <span class="car-address">{{ timeStampToDuration(car.moved_timestamp) }}</span>
                </div>
              </div>
            </div>
          </ion-item>
        </template>
        <ion-item v-if="carStore.groups?.length === 0">
          <ion-label class="ion-text-center">
            <p>Aucun véhicule trouvé</p>
          </ion-label>
        </ion-item>
      </ion-list>

      <!-- Car Modal Component -->
      <car-modal :is-open="isModalOpen" :car="selectedCar" @update:is-open="isModalOpen = $event"/>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {computed, onMounted, ref} from 'vue';
import {useCarStore} from '@/stores/carStore';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonPage,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar
} from '@ionic/vue';
import {
  carOutline,
  carSportOutline,
  locationOutline,
  pauseCircleOutline,
  playSharp,
  powerOutline,
  speedometer,
  stopCircleOutline,
  stopSharp
} from 'ionicons/icons';
import CarModal from '@/components/CarModal.vue';
import {useRoute} from 'vue-router';

const search = ref('');
const statusFilter = ref('all');
const isModalOpen = ref(false);
const selectedCar = ref(null);
const route = useRoute();

const carStore = useCarStore();
const {groups, loading, error, fetchCars} = carStore;

onMounted(() => {
  if (!carStore.groups?.length) carStore.fetchCars();

  // Check if statusFilter is provided in the URL query
  if (route.query.statusFilter && typeof route.query.statusFilter === 'string') {
    const validFilters = ['all', 'online', 'offline', 'ack'];
    const filterFromQuery = route.query.statusFilter;

    if (validFilters.includes(filterFromQuery)) {
      statusFilter.value = filterFromQuery;
    }
  }
});

const getStatusColor = (status: string) => {
  if (status === 'online') return '#2dd36f'; // green
  if (status === 'offline') return '#eb445a'; // red
  if (status === 'ack') return '#ffc409'; // yellow
  return '#92949c'; // gray
};
const getStatusLabel = (status: string) => {
  if (status === 'online') return 'En marche';
  if (status === 'offline') return 'Arrêté';
  if (status === 'ack') return 'En parking';
  return status;
};
const getStatusIcon = (status: string) => {
  if (status === 'online') return carSportOutline;
  if (status === 'offline') return powerOutline;
  if (status === 'ack') return pauseCircleOutline;
  return carOutline;
};
const getSpeedClass = (speed: number) => {
  if (speed > 80) return 'speed-high';
  if (speed > 0) return 'speed-moving';
  return 'speed-stopped';
};
const onSearchInput = (event: any) => {
  search.value = event.target.value;
};

const filteredGroups = computed(() => {
  if (!carStore.groups || !Array.isArray(carStore.groups)) {
    return [];
  }

  let filtered = carStore.groups.map(group => ({...group}));
  if (search.value.trim()) {
    const term = search.value.trim().toLowerCase();
    filtered = filtered
        .map(group => ({
          ...group,
          items: (group.items || []).filter((car) => (car.name || '').toLowerCase().includes(term))
        }));
  }
  if (statusFilter.value !== 'all') {
    filtered = filtered
        .map(group => ({
          ...group,
          items: (group.items || []).filter((car) => car.online === statusFilter.value)
        }));
  }
  return filtered.filter(group => group.items && group.items.length > 0);
});

const openCarModal = (car) => {
  selectedCar.value = car;
  isModalOpen.value = true;
};
import { formatDistanceToNow } from 'date-fns';

const timeStampToDuration = (timestamp: number) => {
  // Handle both seconds and milliseconds
  if (!timestamp) return '-';
  const ts = timestamp < 1e12 ? timestamp * 1000 : timestamp;
  return formatDistanceToNow(new Date(ts), { addSuffix: true });
};
</script>

<style scoped>
.sleek-list {
  padding: 0 0.4rem;
}

.sleek-car-card {
  display: flex;
  background: var(--ion-item-background, #fff);
  border-radius: 6px; /* Reduced from 8px */
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
  margin-bottom: 6px; /* Reduced from 10px */
  overflow: hidden;
  transition: box-shadow 0.2s;
  --min-height: 60px; /* Reduced from 70px */
}

.sleek-car-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.car-status-bar {
  width: 3px; /* Reduced from 4px */
  min-width: 3px; /* Reduced from 4px */
  height: 100%;
  background: #2dd36f;
}

.car-card-content {
  background: transparent;
  flex: 1;
  padding: 6px 10px; /* Reduced from 8px 12px */
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.car-card-header {
  display: flex;
  align-items: center;
  gap: 5px; /* Reduced from 6px */
  margin-bottom: 2px; /* Reduced from 4px */
}

.car-status-icon {
  font-size: 1.1em; /* Reduced from 1.2em */
  vertical-align: middle;
}

.car-name {
  font-size: 0.95em; /* Reduced from 1em */
  font-weight: 600;
  flex: 1;
  color: var(--ion-text-color, #222);
}

.car-status-label {
  font-size: 0.75em; /* Reduced from 0.8em */
  font-weight: 500;
  padding: 1px 6px; /* Reduced horizontal padding from 8px */
  border-radius: 4px; /* Reduced from 6px */
  background: rgba(0, 0, 0, 0.04);
}

.car-card-details {
  display: flex;
  gap: 10px; /* Reduced from 12px */
  margin-top: 0; /* Reduced from 1px */
}

.car-detail {
  display: flex;
  align-items: center;
  gap: 2px; /* Reduced from 3px */
  font-size: 0.8em; /* Reduced from 0.85em */
  color: #444;
}

.car-detail-icon {
  font-size: 0.95em; /* Reduced from 1em */
  color: var(--ion-color-medium, #666);
}



.car-address {
  max-width: 170px; /* Reduced from 180px */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Make segment button labels smaller */
ion-segment-button ion-label {
  font-size: 0.75em;
}
</style>
