<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button></ion-menu-button>
        </ion-buttons>
        <ion-title>Cars</ion-title>
      </ion-toolbar>
      <ion-toolbar>
        <ion-searchbar  @input="onSearchInput" placeholder="Rechercher par nom de voiture..." :debounce="300" />
      </ion-toolbar>
      <ion-toolbar>
        <ion-segment v-model="statusFilter" value="all" scrollable>
          <ion-segment-button value="all">
        <ion-icon :icon="carOutline" style="color: #92949c;" />
        <ion-label>Tous</ion-label>
          </ion-segment-button>
          <ion-segment-button value="online">
        <ion-icon :icon="carSportOutline" style="color: #2dd36f;" />
        <ion-label>En marche</ion-label>
          </ion-segment-button>
          <ion-segment-button value="ack">
        <ion-icon :icon="pauseCircleOutline" style="color: #ffc409;" />
        <ion-label>En parking</ion-label>
          </ion-segment-button>
          <ion-segment-button value="offline">
        <ion-icon :icon="powerOutline" style="color: #eb445a;" />
        <ion-label>Arrêté</ion-label>
          </ion-segment-button>
        </ion-segment>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <div v-if="carStore.loading || carStore.error" class="ion-padding ion-text-center">
        <ion-spinner></ion-spinner>
        <p>Loading cars...</p>
      </div>
      <ion-list v-else class="car-list sleek-list">
        <template v-for="(group, gIdx) in filteredGroups" :key="group.id || gIdx">
          <ion-item v-for="(car, cIdx) in group.items" :key="car.id || cIdx" class="sleek-car-card" @click="openCarModal(car)">
            <div class="car-status-bar" :style="{ background: getStatusColor(car.online) }"></div>
            <div class="car-card-content">
              <div class="car-card-header">
                <span class="car-name">{{ car.name || car.title }}</span>
                <ion-icon :icon="getStatusIcon(car.online)" class="car-status-icon" :style="{ color: getStatusColor(car.online) }" />
                <span class="car-status-label" :style="{ color: getStatusColor(car.online) }">{{ getStatusLabel(car.online) }}</span>
              </div>
              <div class="car-card-details">
                <div class="car-detail">
                  <ion-icon :icon="speedometer" class="car-detail-icon" />
                  <span :class="['car-speed', getSpeedClass(car.speed)]">{{ car.speed }} km/h</span>
                </div>
                <div class="car-detail">
                  <ion-icon :icon="locationOutline" class="car-detail-icon" />
                  <span class="car-address">{{ car.address && car.address !== '-' ? car.address : '-' }}</span>
                </div>
              </div>
            </div>
          </ion-item>
        </template>
        <ion-item v-if="carStore.groups?.length === 0">
          <ion-label class="ion-text-center">
            <p>No cars found</p>
          </ion-label>
        </ion-item>
      </ion-list>
      
      <!-- Car Modal Component -->
      <car-modal :is-open="isModalOpen" :car="selectedCar" @update:is-open="isModalOpen = $event" />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue';
import { useCarStore } from '@/stores/carStore';
import { 
  IonPage, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent,
  IonButtons,
  IonMenuButton,
  IonList,
  IonItem,
  IonLabel,
  IonSpinner,
  IonText,
  IonSearchbar,
  IonIcon,
  IonSegment,
  IonSegmentButton
} from '@ionic/vue';
import { carOutline, carSportOutline, pauseCircleOutline, powerOutline, speedometer, locationOutline } from 'ionicons/icons';
import CarModal from '@/components/CarModal.vue';

const search = ref('');
const statusFilter = ref('all');
const isModalOpen = ref(false);
const selectedCar = ref(null);

const carStore = useCarStore();
const { groups, loading, error, fetchCars } = carStore;

onMounted(() => {
  console.log('List component: groups is', carStore.groups);
  if (!carStore.groups?.length) carStore.fetchCars();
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

  let filtered = carStore.groups.map(group => ({ ...group }));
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
</script>

<style scoped>
.sleek-list {
  padding: 0 0.5rem;
}
.sleek-car-card {
  display: flex;
  background: var(--ion-item-background, #fff);
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.07);
  margin-bottom: 16px;
  overflow: hidden;
  transition: box-shadow 0.2s;
}
.sleek-car-card:hover {
  box-shadow: 0 4px 16px rgba(0,0,0,0.13);
}
.car-status-bar {
  width: 6px;
  min-width: 6px;
  height: 100%;
  background: #2dd36f;
}
.car-card-content {
  background: transparent;
  flex: 1;
  padding: 14px 18px 12px 16px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.car-card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}
.car-status-icon {
  font-size: 1.5em;
  vertical-align: middle;
}
.car-name {
  font-size: 1.13em;
  font-weight: 600;
  flex: 1;
  color: var(--ion-text-color, #222);
}
.car-status-label {
  font-size: 0.98em;
  font-weight: 500;
  padding: 2px 10px;
  border-radius: 8px;
  background: rgba(0,0,0,0.04);
}
.car-card-details {
  display: flex;
  gap: 18px;
  margin-top: 2px;
}
.car-detail {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.98em;
  color: #444;
}
.car-detail-icon {
  font-size: 1.1em;
  color: var(--ion-color-medium, #666);
}
.car-speed.speed-high {
  color: #eb445a;
  font-weight: 600;
}
.car-speed.speed-moving {
  color: #2dd36f;
  font-weight: 600;
}
.car-speed.speed-stopped {
  color: #92949c;
}
.car-address {
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
