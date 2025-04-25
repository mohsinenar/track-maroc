<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button></ion-menu-button>
        </ion-buttons>
        <ion-title>GEOTRACKING MAROC</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <ion-grid>
        <!-- Status Cards Row -->
        <ion-row>
          <ion-col size="12">
            <ion-card class="simple-status-card">
              <ion-card-content>
                <ion-label>Total véhicules : <b>{{ totalVehicules }}</b></ion-label>
              </ion-card-content>
            </ion-card>
          </ion-col>
          <ion-col size="4">
            <ion-card class="simple-status-card">
              <ion-card-content>
                <ion-label>En marche : <b>{{ onlineCount }}</b></ion-label>
              </ion-card-content>
            </ion-card>
          </ion-col>
          <ion-col size="4">
            <ion-card class="simple-status-card">
              <ion-card-content>
                <ion-label>En parking : <b>{{ ackCount }}</b></ion-label>
              </ion-card-content>
            </ion-card>
          </ion-col>
          <ion-col size="4">
            <ion-card class="simple-status-card">
              <ion-card-content>
                <ion-label>Arrêté : <b>{{ offlineCount }}</b></ion-label>
              </ion-card-content>
            </ion-card>
          </ion-col>
        </ion-row>
        <!-- Main Navigation Cards -->
        <ion-row>
          <ion-col size="6" size-md="4">
            <ion-card button class="card-bg nav-card" @click="goTo('/list')" :style="{ backgroundImage: `url('/list-cars.jpg')` }">
              <ion-card-content class="card-vertical">
                <ion-icon :icon="carSportOutline" class="card-icon-top" />
                <ion-label class="card-label">Liste</ion-label>
              </ion-card-content>
            </ion-card>
          </ion-col>
          <ion-col size="6" size-md="4">
            <ion-card button class="card-bg nav-card" @click="goTo('/map')" :style="{ backgroundImage: `url('/bg.jpeg')` }">
              <ion-card-content class="card-vertical">
                <ion-icon :icon="mapOutline" class="card-icon-top" />
                <ion-label class="card-label">Carte</ion-label>
              </ion-card-content>
            </ion-card>
          </ion-col>
          <ion-col size="6" size-md="4">
            <ion-card button class="card-bg nav-card" @click="goTo('/events')" :style="{ backgroundImage: `url('/events.png')` }">
              <ion-card-content class="card-vertical">
                <ion-icon :icon="calendarOutline" class="card-icon-top" />
                <ion-label class="card-label">Événements</ion-label>
              </ion-card-content>
            </ion-card>
          </ion-col>
          <ion-col size="6" size-md="4">
            <ion-card button class="card-bg nav-card" @click="goTo('/historique')" :style="{ backgroundImage: `url('/history.png')` }">
              <ion-card-content class="card-vertical">
                <ion-icon :icon="timeOutline" class="card-icon-top" />
                <ion-label class="card-label">Historique</ion-label>
              </ion-card-content>
            </ion-card>
          </ion-col>
          <ion-col size="6" size-md="4">
            <ion-card button class="card-bg nav-card" @click="goTo('/rapports')" :style="{ backgroundImage: `url('/rapports.png')` }">
              <ion-card-content class="card-vertical">
                <ion-icon :icon="barChartOutline" class="card-icon-top" />
                <ion-label class="card-label">Rapports</ion-label>
              </ion-card-content>
            </ion-card>
          </ion-col>
          <ion-col size="6" size-md="4">
            <ion-card button class="card-bg nav-card" @click="contactSupport" :style="{ backgroundImage: `url('/support.png')` }">
              <ion-card-content class="card-vertical">
                <ion-icon :icon="logoWhatsapp" class="card-icon-top" color="success" />
                <ion-label class="card-label">Support</ion-label>
              </ion-card-content>
            </ion-card>
          </ion-col>
        </ion-row>
      </ion-grid>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonMenuButton, IonGrid, IonRow, IonCol, IonCard, IonCardContent, IonIcon, IonLabel } from '@ionic/vue';
import { carSportOutline, pauseCircleOutline, powerOutline, mapOutline, calendarOutline, timeOutline, barChartOutline, logoWhatsapp } from 'ionicons/icons';
import { useCarStore } from '@/stores/carStore';
import { computed } from 'vue';
import { useRouter } from 'vue-router';

const carStore = useCarStore();
const router = useRouter();

const allCars = computed(() => carStore.groups.flatMap(g => g.items || []));
const totalVehicules = computed(() => allCars.value.length);
const onlineCount = computed(() => allCars.value.filter(car => car.online === 'online').length);
const ackCount = computed(() => allCars.value.filter(car => car.online === 'ack').length);
const offlineCount = computed(() => allCars.value.filter(car => car.online === 'offline').length);

function goTo(path: string) {
  router.push(path);
}
function contactSupport() {
  window.open('https://wa.me/212600000000', '_blank');
}
</script>

<style scoped>
.simple-status-card {
  border-radius: 12px;
  margin-bottom: 10px;
  box-shadow: none;
  background: #fff;
  color: #222;
}
.status-card {
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.07);
  margin-bottom: 12px;
}
.status-content {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 10px;
}
.status-label {
  font-size: 1em;
  color: #666;
}
.status-count {
  font-size: 1.5em;
  font-weight: bold;
  color: #222;
}
.online {
  color: #2dd36f;
  background: #e6f9ef;
}
.ack {
  color: #ffc409;
  background: #fffbe6;
}
.offline {
  color: #eb445a;
  background: #fde8ea;
}
.total {
  color: #3880ff;
  background: #e6f0fd;
}
.total-card {
  margin-bottom: 18px;
}
.card-bg {
  background-size: cover;
  background-position: center;
  position: relative;
  color: #fff;
  overflow: hidden;
  min-height: 110px;
}
.card-bg::before {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.38);
  z-index: 0;
}
.card-vertical, .card-label, .card-icon-top {
  position: relative;
  z-index: 1;
}
.card-vertical {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 90px;
  padding: 18px 0;
}
.card-icon-top {
  margin-bottom: 6px;
  font-size: 2.2em;
}
.card-label {
  font-size: 0.95em;
  margin-top: 0;
  font-weight: 500;
}
.nav-card {
  margin-bottom: 8px;
}
</style>
