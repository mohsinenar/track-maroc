<template>
  <ion-page>
    <side-menu v-if="showMenu"></side-menu>
    <ion-tabs v-if="showMenu">
      <ion-router-outlet id="main-content"></ion-router-outlet>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="home" href="/home">
          <ion-icon :icon="homeOutline"/>
          <ion-label>Accueil</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="list" href="/list">
          <ion-icon :icon="listOutline"/>
          <ion-label>Liste</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="map" href="/map">
          <ion-icon :icon="mapOutline"/>
          <ion-label>Carte</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="history" href="/history">
          <ion-icon :icon="timeOutline"/>
          <ion-label>Historique</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="rapports" href="/rapports">
          <ion-icon :icon="timeOutline"/>
          <ion-label>Rapports</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
    <ion-router-outlet v-else id="main-content"></ion-router-outlet>
  </ion-page>
</template>

<script setup lang="ts">
import {IonIcon, IonLabel, IonPage, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs} from '@ionic/vue';
import SideMenu from '@/components/SideMenu.vue';
import {computed, onMounted, onUnmounted} from 'vue';
import {useRoute} from 'vue-router';
import {useCarStore} from '@/stores/carStore';
import {homeOutline, listOutline, timeOutline, mapOutline} from 'ionicons/icons';

const route = useRoute();
const showMenu = computed(() => route.path !== '/login');

const carStore = useCarStore();
let intervalId: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  carStore.fetchCars();
  intervalId = setInterval(() => {
    carStore.fetchCars();
  }, 15000);
});

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId);
});

const openWhatsApp = () => {
  const phoneNumber = '+212662244939'; // Replace with the actual phone number
  const url = `https://wa.me/${phoneNumber}?text=`;
  window.open(url, '_blank');
};
</script>

<style scoped>
.ion-tab-bar {
  --background: var(--ion-background-color, #fff);
  --color-selected: var(--ion-color-primary, #3880ff);
}
</style>
