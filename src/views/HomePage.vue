<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button></ion-menu-button>
        </ion-buttons>
        <ion-title size="small">GEOTRACKING MAROC</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <ion-grid>
        <!-- Status Cards Row -->
        <ion-row class="status-row">
          <ion-col size="6">
            <div class="status-ui-card total" @click="goTo('/list')">
              <div class="status-card-content">
                <div class="status-icon-circle total">
                  <ion-icon :icon="carSportOutline"/>
                </div>
                <div class="status-text">
                  <div class="status-count">{{ totalVehicules }}</div>
                  <div class="status-label">Total</div>
                </div>
              </div>
            </div>
          </ion-col>
          <ion-col size="6">
            <div class="status-ui-card marche" @click="goTo('/list', { statusFilter: 'online' })">
              <div class="status-card-content">
                <div class="status-icon-circle marche">
                  <ion-icon :icon="carSportOutline"/>
                </div>
                <div class="status-text">
                  <div class="status-count">{{ onlineCount }}</div>
                  <div class="status-label">Marche</div>
                </div>
              </div>
            </div>
          </ion-col>
          <ion-col size="6">
            <div class="status-ui-card parking" @click="goTo('/list', { statusFilter: 'ack' })">
              <div class="status-card-content">
                <div class="status-icon-circle parking">
                  <ion-icon :icon="pauseCircleOutline"/>
                </div>
                <div class="status-text">
                  <div class="status-count">{{ ackCount }}</div>
                  <div class="status-label">Parking</div>
                </div>
              </div>
            </div>
          </ion-col>
          <ion-col size="6">
            <div class="status-ui-card stop" @click="goTo('/list', { statusFilter: 'offline' })">
              <div class="status-card-content">
                <div class="status-icon-circle stop">
                  <ion-icon :icon="powerOutline"/>
                </div>
                <div class="status-text">
                  <div class="status-count">{{ offlineCount }}</div>
                  <div class="status-label">Arrêté</div>
                </div>
              </div>
            </div>
          </ion-col>
        </ion-row>
        <!-- Main Navigation Cards -->
        <ion-row>
          <ion-col size="6">
            <ion-card button class="dark-nav-card" @click="goTo('/list')"
                      :style="{ backgroundImage: `url('/list-cars.jpg')` }">
              <ion-card-content class="dark-card-content">
                <ion-icon :icon="carSportOutline" class="dark-card-icon"/>
                <ion-label class="dark-card-label">Liste</ion-label>
              </ion-card-content>
            </ion-card>
          </ion-col>
          <ion-col size="6">
            <ion-card button class="dark-nav-card" @click="goTo('/map')"
                      :style="{ backgroundImage: `url('/map.png')` }">
              <ion-card-content class="dark-card-content">
                <ion-icon :icon="mapOutline" class="dark-card-icon"/>
                <ion-label class="dark-card-label">Carte</ion-label>
              </ion-card-content>
            </ion-card>
          </ion-col>
          <ion-col size="6">
            <ion-card button class="dark-nav-card" @click="goTo('/events')"
                      :style="{ backgroundImage: `url('/events.png')` }">
              <ion-card-content class="dark-card-content">
                <ion-icon :icon="calendarOutline" class="dark-card-icon"/>
                <ion-label class="dark-card-label">Événements</ion-label>
              </ion-card-content>
            </ion-card>
          </ion-col>
          <ion-col size="6">
            <ion-card button class="dark-nav-card" @click="goTo('/history')"
                      :style="{ backgroundImage: `url('/history.png')` }">
              <ion-card-content class="dark-card-content">
                <ion-icon :icon="timeOutline" class="dark-card-icon"/>
                <ion-label class="dark-card-label">Historique</ion-label>
              </ion-card-content>
            </ion-card>
          </ion-col>
          <ion-col size="6">
            <ion-card button class="dark-nav-card" @click="goTo('/rapports')"
                      :style="{ backgroundImage: `url('/rapports.png')` }">
              <ion-card-content class="dark-card-content">
                <ion-icon :icon="barChartOutline" class="dark-card-icon"/>
                <ion-label class="dark-card-label">Rapports</ion-label>
              </ion-card-content>
            </ion-card>
          </ion-col>
          <ion-col size="6">
            <ion-card button class="dark-nav-card" @click="contactSupport"
                      :style="{ backgroundImage: `url('/support.png')` }">
              <ion-card-content class="dark-card-content">
                <ion-icon :icon="logoWhatsapp" class="dark-card-icon"/>
                <ion-label class="dark-card-label">Support</ion-label>
              </ion-card-content>
            </ion-card>
          </ion-col>
        </ion-row>
      </ion-grid>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonButtons,
  IonCard,
  IonCardContent,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonIcon,
  IonLabel,
  IonMenuButton,
  IonPage,
  IonRow,
  IonTitle,
  IonToolbar
} from '@ionic/vue';
import {
  barChartOutline,
  calendarOutline,
  carSportOutline,
  logoWhatsapp,
  mapOutline,
  pauseCircleOutline,
  powerOutline,
  timeOutline
} from 'ionicons/icons';
import {useCarStore} from '@/stores/carStore';
import {computed} from 'vue';
import {useRouter} from 'vue-router';

const carStore = useCarStore();
const router = useRouter();

const allCars = computed(() => carStore.groups.flatMap(g => g.items || []));
const totalVehicules = computed(() => allCars.value.length);
const onlineCount = computed(() => allCars.value.filter(car => car.online === 'online').length);
const ackCount = computed(() => allCars.value.filter(car => car.online === 'ack').length);
const offlineCount = computed(() => allCars.value.filter(car => car.online === 'offline').length);

function goTo(path: string, query?: object) {
  router.push({path, query});
}

function contactSupport() {
  window.open('https://wa.me/212662244939', '_blank');
}
</script>

<style scoped>
.status-row {
  margin-bottom: 12px; /* Reduced from 18px */
}

.status-ui-card {
  background: #1e1e1e;
  border-radius: 16px; /* Slightly reduced radius */
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  position: relative;
  min-height: 80px; /* Reduced further from 100px */
  transition: box-shadow 0.2s;
  padding: 8px;
}

.status-ui-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
}

.status-card-content {
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.status-icon-circle {
  width: 40px; /* Reduced from 48px */
  height: 40px; /* Reduced from 48px */
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  font-size: 1.5em; /* Reduced from 1.7em */
  background: #2a2a2a;
}

.status-icon-circle.total {
  background: rgba(56, 128, 255, 0.2);
  color: #3880ff;
}

.status-icon-circle.marche {
  background: rgba(45, 211, 111, 0.2);
  color: #2dd36f;
}

.status-icon-circle.parking {
  background: rgba(255, 196, 9, 0.2);
  color: #ffc409;
}

.status-icon-circle.stop {
  background: rgba(235, 68, 90, 0.2);
  color: #eb445a;
}

.status-text {
  margin-left: 12px;
}

.status-count {
  font-size: 1.8em; /* Reduced from 2.1em */
  font-weight: 700;
  color: #ffffff;
  line-height: 1.1;
}

.status-label {
  font-size: 0.9em; /* Reduced from 1em */
  color: #a0a0a0;
  font-weight: 500;
}

.status-dot {
  position: absolute;
  right: 6px;
  bottom: 6px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  box-shadow: 0 0 8px rgba(0, 0, 0, 0.12);
  animation: pulse 1.2s infinite;
}

.status-dot.marche {
  background: #2dd36f;
}

.status-dot.parking {
  background: #ffc409;
}

.status-dot.stop {
  background: #eb445a;
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.3);
    opacity: 0.7;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.dark-nav-card {
  background-size: cover;
  background-position: center;
  border-radius: 10px; /* Reduced from 12px */
  color: #fff;
  text-align: center;
  margin-bottom: 8px; /* Reduced from 12px */
  box-shadow: none;
  position: relative;
  overflow: hidden;
}

.dark-nav-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.65);
  z-index: 1;
}

.dark-card-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 14px 0; /* Reduced from 20px 0 */
  position: relative;
  z-index: 2;
}

.dark-card-icon {
  font-size: 2.2em; /* Reduced from 2.5em */
  margin-bottom: 6px; /* Reduced from 10px */
  color: #fff;
}

.dark-card-label {
  font-size: 1.2em; /* Reduced from 1.3em */
  font-weight: bold;
  color: #fff;
  text-align: center;
}

.status-ui-card.horizontal {
  flex-direction: row;
  justify-content: flex-start;
  padding: 12px 16px; /* Reduced from 15px 20px */
  min-height: auto;
}

.status-text {
  margin-left: 16px; /* Reduced from 20px */
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
</style>
