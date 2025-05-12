<template>
  <ion-menu content-id="main-content" type="overlay">
    <ion-header>
      <ion-toolbar>
        <ion-title>Menu</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-list>
        <ion-item v-for="item in menuItems" :key="item.path" :router-link="item.path" router-direction="root"
                  :class="{ 'selected': isActive(item.path) }" @click="closeMenu">
          <ion-icon :icon="item.icon" slot="start"></ion-icon>
          <ion-label>{{ item.title }}</ion-label>
        </ion-item>
        <ion-item>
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
import {useRoute, useRouter} from 'vue-router';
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
  menuController
} from '@ionic/vue';
import {
  documentTextOutline,
  homeOutline,
  listOutline,
  logOutOutline,
  logoWhatsapp,
  mapOutline,
  timeOutline
} from 'ionicons/icons';
import {authService} from '@/services/authService';

const route = useRoute();
const router = useRouter();
const openWhatsApp = () => {
  const phoneNumber = '212662244939'; // Replace with the actual phone number
  const url = `https://wa.me/${phoneNumber}?text=`;
  window.open(url, '_blank');
};
const menuItems = [
  {title: 'Accueil', path: '/home', icon: homeOutline},
  {title: 'Carte (Map)', path: '/map', icon: mapOutline},
  {title: 'Liste', path: '/list', icon: listOutline},
  {title: 'Historique', path: '/history', icon: timeOutline},
  {title: 'Rapports', path: '/rapports', icon: documentTextOutline}
];

const isActive = (path: string) => {
  return route.path === path;
};

const closeMenu = () => {
  menuController.close();
};

const logout = async () => {
  await authService.logout?.(); // If you have a logout method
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