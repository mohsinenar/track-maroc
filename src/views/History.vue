<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button></ion-menu-button>
        </ion-buttons>
        <ion-title>Historique</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <div class="vehicle-selection">
        <h4>Sélectionner un véhicule</h4>
        <ion-item>
          <ion-select v-model="selectedDeviceId" placeholder="Sélectionnez un véhicule">
            <ion-select-option v-for="car in cars" :key="car.id" :value="car.id">{{ car.name }}</ion-select-option>
          </ion-select>
        </ion-item>
      </div>

      <div class="time-period-section">
        <h4>Période</h4>
        <div class="time-period-options">
          <ion-chip 
            v-for="period in periods" 
            :key="period.value" 
            :color="selectedPeriod === period.value ? 'primary' : ''" 
            @click="selectPeriod(period.value)"
            outline
            :class="{ 'selected-chip': selectedPeriod === period.value }"
          >
            <ion-icon :icon="period.icon"></ion-icon>
            <ion-label>{{ period.label }}</ion-label>
          </ion-chip>
        </div>
      </div>

      <ion-card class="date-range-card" v-if="selectedPeriod === 'custom'">
        <ion-card-content>
          <ion-grid>
            <ion-row>
              <ion-col size="6">
                <ion-item lines="none" button detail @click="showDateRangePicker = true">
                  <ion-label>Du</ion-label>
                  <ion-note slot="end">{{ formatDateDisplay(fromDate) }}</ion-note>
                </ion-item>
              </ion-col>
              <ion-col size="6">
                <ion-item lines="none" button detail @click="showFromTimePicker = true">
                  <ion-label>À</ion-label>
                  <ion-note slot="end">{{ formatTimeDisplay(fromTime) }}</ion-note>
                </ion-item>
              </ion-col>
            </ion-row>
            <ion-row>
              <ion-col size="6">
                <ion-item lines="none" button detail @click="showDateRangePicker = true">
                  <ion-label>Au</ion-label>
                  <ion-note slot="end">{{ formatDateDisplay(toDate) }}</ion-note>
                </ion-item>
              </ion-col>
              <ion-col size="6">
                <ion-item lines="none" button detail @click="showToTimePicker = true">
                  <ion-label>À</ion-label>
                  <ion-note slot="end">{{ formatTimeDisplay(toTime) }}</ion-note>
                </ion-item>
              </ion-col>
            </ion-row>
          </ion-grid>
        </ion-card-content>
      </ion-card>

      <ion-item lines="none" class="snap-to-road-toggle">
        <ion-toggle v-model="snapToRoad" labelPlacement="start">
          <ion-label>Suivre les routes</ion-label>
        </ion-toggle>
      </ion-item>

      <ion-button class="search-button" expand="block" @click="fetchHistory" :disabled="!isFormValid || loading" color="primary">
        <ion-icon :icon="searchOutline" slot="start"></ion-icon>
        Rechercher
      </ion-button>

      <ion-modal :is-open="showDateRangePicker" @didDismiss="showDateRangePicker = false" class="date-range-modal">
        <ion-header>
          <ion-toolbar>
            <ion-title>Sélectionner les dates</ion-title>
            <ion-buttons slot="end">
              <ion-button @click="showDateRangePicker = false">Fermer</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>
        <ion-content class="ion-padding">
          <h5>Date de début</h5>
          <ion-datetime 
            presentation="date" 
            v-model="fromDate" 
            locale="fr-FR" 
            first-day-of-week="1"
            size="cover"
            :max="toDate"
          ></ion-datetime>
          <h5>Date de fin</h5>
          <ion-datetime 
            presentation="date" 
            v-model="toDate" 
            locale="fr-FR" 
            first-day-of-week="1"
            size="cover"
            :min="fromDate"
          ></ion-datetime>
          <ion-button expand="block" @click="showDateRangePicker = false" class="mt-2">
            Confirmer
          </ion-button>
        </ion-content>
      </ion-modal>

      <ion-modal :is-open="showFromTimePicker" @didDismiss="showFromTimePicker = false">
        <ion-header>
          <ion-toolbar>
            <ion-title>Heure de début</ion-title>
            <ion-buttons slot="end">
              <ion-button @click="showFromTimePicker = false">Fermer</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>
        <ion-content class="ion-padding">
          <ion-datetime
            presentation="time"
            v-model="fromTime"
            locale="fr-FR"
            size="cover"
            @ionChange="showFromTimePicker = false"
          ></ion-datetime>
        </ion-content>
      </ion-modal>

      <ion-modal :is-open="showToTimePicker" @didDismiss="showToTimePicker = false">
        <ion-header>
          <ion-toolbar>
            <ion-title>Heure de fin</ion-title>
            <ion-buttons slot="end">
              <ion-button @click="showToTimePicker = false">Fermer</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>
        <ion-content class="ion-padding">
          <ion-datetime
            presentation="time"
            v-model="toTime"
            locale="fr-FR"
            size="cover"
            @ionChange="showToTimePicker = false"
          ></ion-datetime>
        </ion-content>
      </ion-modal>

      <div v-if="loading" class="loading-container">
        <ion-spinner name="circles"></ion-spinner>
        <p>Chargement de l'historique...</p>
      </div>

      <div v-if="historyData && !loading" class="results-container">
        <ion-segment v-model="activeTab">
          <ion-segment-button value="summary">
            <ion-label>Résumé</ion-label>
          </ion-segment-button>
          <ion-segment-button value="details">
            <ion-label>Détails</ion-label>
          </ion-segment-button>
        </ion-segment>

        <div v-if="activeTab === 'summary'">
          <ion-card class="summary-card">
            <ion-card-content>
              <div class="summary-row">
                <div class="summary-tile">
                  <ion-icon :icon="speedometerOutline" color="primary"></ion-icon>
                  <div class="summary-value">{{ historyData.top_speed || '0' }} <span>km/h</span></div>
                  <div class="summary-label">Vitesse max</div>
                </div>
                
                <div class="summary-tile">
                  <ion-icon :icon="navigateOutline" color="tertiary"></ion-icon>
                  <div class="summary-value">{{ historyData.distance_sum || '0' }} <span>km</span></div>
                  <div class="summary-label">Distance</div>
                </div>
              </div>

              <div class="summary-row">
                <div class="summary-tile">
                  <ion-icon :icon="timeOutline" color="success"></ion-icon>
                  <div class="summary-value">{{ historyData.move_duration || '0:00' }}</div>
                  <div class="summary-label">En mouvement</div>
                </div>
                
                <div class="summary-tile">
                  <ion-icon :icon="pauseOutline" color="warning"></ion-icon>
                  <div class="summary-value">{{ historyData.stop_duration || '0:00' }}</div>
                  <div class="summary-label">À l'arrêt</div>
                </div>
              </div>

              <div class="summary-row">
                <div class="summary-tile">
                  <ion-icon :icon="waterOutline" color="danger"></ion-icon>
                  <div class="summary-value">{{ historyData.fuel_consumption || '0' }} <span>L</span></div>
                  <div class="summary-label">Carburant</div>
                </div>
                
                <div class="summary-tile">
                  <ion-icon :icon="buildOutline" color="dark"></ion-icon>
                  <div class="summary-value">{{ historyData.engine_hours || '0:00' }}</div>
                  <div class="summary-label">Heures moteur</div>
                </div>
              </div>
            </ion-card-content>
          </ion-card>
        </div>

        <div v-else-if="activeTab === 'details'">
          <ion-list class="history-list" v-if="historyData.items && historyData.items.length > 0">
            <ion-item-group>
              <ion-item-divider sticky>
                <ion-label>Évènements ({{ historyData.items.length }})</ion-label>
              </ion-item-divider>
            <HistoryItem 
                v-for="(item, index) in historyData.items" 
                :key="index" 
                :item="item" 
                @click="showEventDetails(item)" 
            />
            </ion-item-group>
          </ion-list>

          <ion-card v-else class="no-data-card">
            <ion-card-content class="ion-text-center">
              <ion-icon :icon="alertCircleOutline" color="medium" size="large"></ion-icon>
              <p>Aucune donnée d'historique trouvée pour la période sélectionnée.</p>
            </ion-card-content>
          </ion-card>
        </div>
      </div>

      <!-- Using the HistoryItemDetails component instead of inline modal -->
      <HistoryItemDetails 
        :is-open="showEventModal" 
        :event="selectedEvent"
        @update:is-open="showEventModal = $event"
      />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {computed, onMounted, ref} from 'vue';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonChip,
  IonCol,
  IonContent,
  IonDatetime,
  IonGrid,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemDivider,
  IonItemGroup,
  IonLabel,
  IonList,
  IonMenuButton,
  IonModal,
  IonNote,
  IonPage,
  IonRow,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToggle,
  IonToolbar
} from '@ionic/vue';
import {
  alertCircleOutline,
  bicycleOutline,
  buildOutline,
  busOutline,
  calendarClearOutline,
  calendarOutline,
  carOutline,
  carSportOutline,
  hourglassOutline,
  navigateOutline,
  pauseOutline,
  searchOutline,
  speedometerOutline,
  timeOutline,
  timeSharp,
  todayOutline,
  waterOutline
} from 'ionicons/icons';
import {useCarStore} from '@/stores/carStore';
import {apiClient} from '@/services/apiClient';
import {authService} from '@/services/authService';
import {format} from 'date-fns';
import HistoryItemDetails from '@/components/history/HistoryItemDetails.vue';
import HistoryItem from '@/components/history/HistoryItem.vue';

const carStore = useCarStore();
const cars = computed(() => {
  if (!carStore.groups || !Array.isArray(carStore.groups)) {
    return [];
  }
  
  return carStore.groups.flatMap(group => {
    if (!group.items || !Array.isArray(group.items)) {
      return [];
    }
    return group.items;
  });
});

const periods = [
  { label: "Aujourd'hui", value: 'today', icon: todayOutline },
  { label: "Hier", value: 'yesterday', icon: calendarOutline },
  { label: "7 jours", value: 'last7days', icon: calendarClearOutline },
  { label: "30 jours", value: 'last30days', icon: hourglassOutline },
  { label: "Personnalisé", value: 'custom', icon: timeSharp }
];

const selectedDeviceId = ref(null);
const fromDate = ref(format(new Date(), 'yyyy-MM-dd'));
const fromTime = ref('00:00');
const toDate = ref(format(new Date(), 'yyyy-MM-dd'));
const toTime = ref('23:59');
const snapToRoad = ref(true);
const selectedPeriod = ref('today');
const activeTab = ref('summary');

const loading = ref(false);
const historyData = ref(null);
const error = ref('');

const showDateRangePicker = ref(false);
const showFromTimePicker = ref(false);
const showToTimePicker = ref(false);
const showEventModal = ref(false);
const selectedEvent = ref(null);

const isFormValid = computed(() => {
  return selectedDeviceId.value && fromDate.value && fromTime.value && toDate.value && toTime.value;
});

onMounted(async () => {
  if (!carStore.groups?.length) {
    await carStore.fetchCars();
  }
  
  if (cars.value.length > 0) {
    selectedDeviceId.value = cars.value[0].id;
  }
  
  applyPeriodDates('today');
});

function selectPeriod(periodValue) {
  selectedPeriod.value = periodValue;
  applyPeriodDates(periodValue);
}

function applyPeriodDates(period) {
  const today = new Date();
  
  if (period === 'today') {
    fromDate.value = format(today, 'yyyy-MM-dd');
    toDate.value = format(today, 'yyyy-MM-dd');
    fromTime.value = '00:00';
    toTime.value = '23:59';
  } 
  else if (period === 'yesterday') {
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    fromDate.value = format(yesterday, 'yyyy-MM-dd');
    toDate.value = format(yesterday, 'yyyy-MM-dd');
    fromTime.value = '00:00';
    toTime.value = '23:59';
  } 
  else if (period === 'last7days') {
    const last7days = new Date();
    last7days.setDate(today.getDate() - 6);
    fromDate.value = format(last7days, 'yyyy-MM-dd');
    toDate.value = format(today, 'yyyy-MM-dd');
    fromTime.value = '00:00';
    toTime.value = '23:59';
  } 
  else if (period === 'last30days') {
    const last30days = new Date();
    last30days.setDate(today.getDate() - 29);
    fromDate.value = format(last30days, 'yyyy-MM-dd');
    toDate.value = format(today, 'yyyy-MM-dd');
    fromTime.value = '00:00';
    toTime.value = '23:59';
  }
}

async function fetchHistory() {
  if (!isFormValid.value) return;
  
  loading.value = true;
  error.value = '';
  historyData.value = null;
  
  try {
    const token = await authService.getToken();
    if (!token) {
      error.value = 'Authentication required';
      loading.value = false;
      return;
    }
    
    const params = {
      device_id: selectedDeviceId.value,
      from_date: fromDate.value,
      from_time: fromTime.value,
      to_date: toDate.value,
      to_time: toTime.value,
      snap_to_road: snapToRoad.value,
      lang: 'fr',
      user_api_hash: token
    };
    
    const response = await apiClient.get('/get_history', { params });
    historyData.value = response;
  } catch (err) {
    error.value = err.message || 'Failed to load history data';
  } finally {
    loading.value = false;
  }
}

function getCarTypeIcon(car) {
  if (!car || !car.name) return carSportOutline;
  
  const name = car.name.toLowerCase();
  
  if (name.includes('camion') || name.includes('truck')) {
    return carSportOutline;
  } else if (name.includes('moto') || name.includes('bike')) {
    return bicycleOutline;
  } else if (name.includes('bus')) {
    return busOutline;
  } else if (name.includes('suv')) {
    return carSportOutline;
  } else if (name.includes('van') || name.includes('fourgon')) {
    return carOutline;
  }
  
  return carSportOutline;
}

function showEventDetails(event) {
  selectedEvent.value = event;
  showEventModal.value = true;
}

function formatDateTime(timestamp) {
  if (!timestamp) return 'N/A';
  
  if (typeof timestamp === 'string' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(timestamp)) {
    return timestamp;
  }
  
  try {
    const date = new Date(typeof timestamp === 'string' ? parseInt(timestamp) * 1000 : timestamp * 1000);
    return format(date, 'dd/MM/yyyy HH:mm:ss');
  } catch (e) {
    return timestamp?.toString() || 'N/A';
  }
}

function formatDateDisplay(dateString) {
  try {
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      const [year, month, day] = dateString.split('-').map(Number);
      return `${day.toString().padStart(2, '0')}/${month.toString().padStart(2, '0')}/${year}`;
    }
    
    const date = new Date(dateString);
    return format(date, 'dd/MM/yyyy');
  } catch (e) {
    return dateString;
  }
}

function formatTimeDisplay(timeString) {
  try {
    if (/^\d{2}:\d{2}$/.test(timeString)) {
      return timeString;
    }
    
    if (timeString.includes('T')) {
      const [, time] = timeString.split('T');
      return time.substring(0, 5);
    }
    
    const date = new Date(`1970-01-01T${timeString}`);
    return format(date, 'HH:mm');
  } catch (e) {
    return timeString;
  }
}

function getStatusLabel(status) {
  const statusMap = {
    '1': 'En marche',
    '2': 'Arrêté',
    '3': 'Ralenti',
    '4': 'Hors ligne',
    '5': 'Notification'
  };
  
  return statusMap[status] || status;
}

function getStatusColor(status) {
  const colorMap = {
    '1': 'success',
    '2': 'danger',
    '3': 'warning',
    '4': 'medium',
    '5': 'tertiary'
  };
  
  return colorMap[status] || 'primary';
}
</script>

<style scoped>
.vehicle-selection {
  margin-bottom: 20px;
}

.vehicle-selection h4 {
  margin-left: 8px;
  color: var(--ion-color-medium);
  font-size: 14px;
  font-weight: 500;
}

.vehicle-select-item {
  margin-bottom: 10px;
}

.car-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.car-status {
  font-size: 12px;
}

.car-status.online {
  color: var(--ion-color-success);
}

.car-status.offline {
  color: var(--ion-color-danger);
}

.time-period-section {
  margin-bottom: 20px;
}

.time-period-section h4 {
  margin-left: 8px;
  color: var(--ion-color-medium);
  font-size: 14px;
  font-weight: 500;
}

.time-period-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.date-range-card {
  margin-bottom: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

ion-chip {
  --background: var(--ion-color-light);
  height: 40px;
}

ion-chip.selected-chip {
  --background: var(--ion-color-primary-tint);
  font-weight: bold;
}

.snap-to-road-toggle {
  margin-bottom: 20px;
}

.search-button {
  margin: 0 0 20px;
  --border-radius: 10px;
  height: 48px;
  font-weight: 600;
}

.results-container {
  margin-top: 10px;
}

.summary-card {
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  margin-top: 16px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}

.summary-row:last-child {
  margin-bottom: 0;
}

.summary-tile {
  width: 48%;
  background-color: var(--ion-color-light);
  border-radius: 10px;
  padding: 16px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.summary-tile ion-icon {
  font-size: 30px;
  margin-bottom: 8px;
}

.summary-value {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 4px;
}

.summary-value span {
  font-size: 14px;
  opacity: 0.7;
}

.summary-label {
  font-size: 12px;
  color: var(--ion-color-medium);
}

.history-list {
  background: transparent;
  margin-top: 16px;
}

.history-item {
  --border-radius: 10px;
  --padding-start: 16px;
  --padding-end: 16px;
  margin-bottom: 8px;
  --background: var(--ion-color-light);
}

.status-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-right: 8px;
}

.status-indicator.status-1 {
  background-color: var(--ion-color-success);
}

.status-indicator.status-2 {
  background-color: var(--ion-color-danger);
}

.status-indicator.status-3 {
  background-color: var(--ion-color-warning);
}

.status-indicator.status-4 {
  background-color: var(--ion-color-medium);
}
.status-indicator.status-5 {
  background-color: var(--ion-color-tertiary);
}

ion-item-divider {
  --background: transparent;
  --color: var(--ion-color-medium);
  font-weight: 600;
  font-size: 14px;
  letter-spacing: 0.5px;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 0;
}

.loading-container ion-spinner {
  margin-bottom: 16px;
}

.no-data-card {
  margin-top: 20px;
  border-radius: 16px;
}

.no-data-card ion-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.date-range-modal ion-datetime {
  border-radius: 10px;
  margin-bottom: 16px;
}

.mt-2 {
  margin-top: 16px;
}
</style>