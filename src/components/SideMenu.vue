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
          <ion-item lines="full" button @click="openWhatsApp">
            <ion-icon :icon="logoWhatsapp" slot="start"></ion-icon>
            <ion-label>Support</ion-label>
          </ion-item>
          <ion-item lines="full" button @click="openPrivacyPolicy">
            <ion-icon :icon="shieldCheckmarkOutline" slot="start"></ion-icon>
            <ion-label>Politique de confidentialité</ion-label>
          </ion-item>
          <ion-item lines="full" button @click="requestAccountDeletion">
            <ion-icon :icon="trashOutline" slot="start" color="danger"></ion-icon>
            <ion-label>Supprimer mon compte</ion-label>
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
  alertController,
  menuController,
} from '@ionic/vue';
import {
  codeSharp,
  homeSharp,
  listSharp,
  logOutOutline,
  logoWhatsapp,
  map,
  mapSharp,
  notificationsSharp,
  shieldCheckmarkOutline,
  syncCircleSharp,
  timeSharp,
  trashOutline
} from 'ionicons/icons';
import { authService } from '@/services/authService';

import { Capacitor } from '@capacitor/core';
import { stopPushListeners } from '@/services/pushNotificationService';
import { unregisterDeviceToken } from '@/services/convexNotifications';
import { PRIVACY_POLICY_URL, whatsAppSupportUrl } from '@/config/appConfig';

const route = useRoute();
const router = useRouter();
const openWhatsApp = () => {
  window.open(whatsAppSupportUrl(), '_blank');
};

const openPrivacyPolicy = () => {
  window.open(PRIVACY_POLICY_URL, '_blank');
};

// Accounts are created by dealers, so deletion goes through support
// (App Store guideline 5.1.1(v) requires an in-app way to start it).
const requestAccountDeletion = async () => {
  const email = await authService.getEmail();
  const alert = await alertController.create({
    header: 'Supprimer mon compte',
    message:
      'Votre compte a été créé par votre revendeur. Envoyez une demande au support TrackMaroc ' +
      'pour supprimer votre compte et les données associées.',
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      {
        text: 'Envoyer la demande',
        handler: () => {
          const message =
            'Bonjour, je souhaite supprimer mon compte TrackMaroc et les données associées.' +
            (email ? ` Email du compte : ${email}` : '');
          window.open(whatsAppSupportUrl(message), '_blank');
        },
      },
    ],
  });
  await alert.present();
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
  if (Capacitor.isNativePlatform()) {
    await stopPushListeners().catch((err) => console.error(err));
  }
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