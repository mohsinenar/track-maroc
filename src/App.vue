<template>
  <ion-app>
    <ion-page>
      <side-menu v-if="showMenu"></side-menu>
      <ion-tabs v-if="showMenu">
        <ion-router-outlet id="main-content"></ion-router-outlet>
        <ion-tab-bar slot="bottom">
          <ion-tab-button tab="home" href="/home">
            <ion-icon :icon="home" style="color: #6b7280;" />
            <ion-label>Accueil</ion-label>
          </ion-tab-button>
          <ion-tab-button tab="list" href="/list">
            <ion-icon :icon="list" style="color: #10b981;" />
            <ion-label>Liste</ion-label>
          </ion-tab-button>
          <ion-tab-button tab="map" href="/map">
            <ion-icon :icon="map" style="color: #3b82f6;" />
            <ion-label>Carte</ion-label>
          </ion-tab-button>
          <ion-tab-button tab="history" href="/events">
            <ion-icon :icon="notifications" style="color: #f59e0b;" />
            <ion-label>Alertes</ion-label>
          </ion-tab-button>
          <ion-tab-button tab="rapports" href="/rapports">
            <ion-icon :icon="barChart" style="color: #8b5cf6;" />
            <ion-label>Rapports</ion-label>
          </ion-tab-button>
        </ion-tab-bar>
      </ion-tabs>
      <ion-router-outlet v-else id="main-content"></ion-router-outlet>
    </ion-page>
  </ion-app>
</template>

<script setup lang="ts">
import { IonIcon, IonLabel, IonPage, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs, IonApp } from '@ionic/vue';
import SideMenu from '@/components/SideMenu.vue';
import { computed, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { useCarStore } from '@/stores/carStore';
import { home, list, barChart, map, notifications } from 'ionicons/icons';

const route = useRoute();
const showMenu = computed(() => route.path !== '/login');

const carStore = useCarStore();
let intervalId: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  carStore.fetchCars();
  intervalId = setInterval(() => {
    carStore.fetchCars();
  }, 5000);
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

body {
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
  padding-left: env(safe-area-inset-left);
  padding-right: env(safe-area-inset-right);
}

</style>
