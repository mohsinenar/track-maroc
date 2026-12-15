<template>
    <ion-menu content-id="main-content" type="overlay">
      <ion-header>
        <ion-toolbar style="padding: 6px;">
          <ion-icon size="large" slot="start" color="danger" :icon="map"></ion-icon>
          <ion-title size="small">Géotracking Maroc</ion-title>
        </ion-toolbar>
      </ion-header>

      <ion-content>
        <ion-list>
          <ion-item lines="full" v-for="item in menuItems" :key="item.path" :router-link="item.path"
            router-direction="root" :class="{ 'selected': isActive(item.path) }" @click="closeMenu">
            <ion-icon :icon="item.icon" slot="start"></ion-icon>
            <ion-label>{{ item.title }}</ion-label>
          </ion-item>
          <ion-item lines="full">
            <ion-icon :icon="logoWhatsapp" slot="start"></ion-icon>
            <ion-label @click="openWhatsApp">Support</ion-label>
          </ion-item>
        </ion-list>
      </ion-content>
      <ion-footer>
        <ion-toolbar>
          <ion-button expand="block" color="danger" @click="logout">
            <ion-icon :icon="logOutOutline" slot="start"></ion-icon>
            Déconnexion
          </ion-button>
        </ion-toolbar>
      </ion-footer>
    </ion-menu>
</template>

<script lang="ts" setup>
import { useRoute, useRouter } from 'vue-router';
import {
  IonButton,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenu,
  IonTitle,
  IonToolbar,
  menuController,
} from '@ionic/vue';
import {
  codeOutline,
  codeSharp,
  homeOutline,
  homeSharp,
  listOutline,
  listSharp,
  logOutOutline,
  logoWhatsapp,
  map,
  mapOutline,
  mapSharp,
  notificationsOutline,
  notificationsSharp,
  syncCircleSharp,
  timeOutline,
  timeSharp
} from 'ionicons/icons';
import { authService } from '@/services/authService';

import { PushNotifications } from '@capacitor/push-notifications';
import { unregisterDeviceToken } from '@/services/convexNotifications';

const route = useRoute();
const router = useRouter();
const openWhatsApp = () => {
  const phoneNumber = '212662244939'; // Replace with the actual phone number
  const url = `https://wa.me/${phoneNumber}?text=`;
  window.open(url, '_blank');
};
const menuItems = [
  { title: 'Accueil', path: '/home', icon: homeSharp },
  { title: 'Carte (Map)', path: '/map', icon: mapSharp },
  { title: 'Liste des véhicules', path: '/list', icon: listSharp },
  { title: 'Historique', path: '/history', icon: timeSharp },
  { title: 'Commandes', path: '/commands', icon: codeSharp },
  { title: 'Abonnements', path: '/subscriptions', icon: syncCircleSharp },
  { title: 'Paramètres des alertes', path: '/alerts-config', icon: notificationsSharp },
];

const isActive = (path: string) => {
  return route.path === path;
};

const closeMenu = () => {
  menuController.close();
};

const logout = async () => {
  try {
    await unregisterDeviceToken();
  } catch (err) {
    console.error('Échec de la désinscription des notifications :', err);
  }
  await PushNotifications.removeAllListeners();
  await authService.logout(); // If you have a logout method
  router.replace('/login');
  menuController.close();
};
</script>

<style scoped>
.selected {
  --background: var(--ion-color-light);
  font-weight: bold;
}
</style>