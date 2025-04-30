<template>
  <ion-menu content-id="main-content" type="overlay">
    <ion-header>
      <ion-toolbar>
        <ion-title>Menu</ion-title>
      </ion-toolbar>
    </ion-header>
    
    <ion-content>
      <ion-list>
        <ion-item v-for="item in menuItems" :key="item.path" :router-link="item.path" router-direction="root" :class="{ 'selected': isActive(item.path) }" @click="closeMenu">
          <ion-icon :icon="item.icon" slot="start"></ion-icon>
          <ion-label>{{ item.title }}</ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
    <ion-footer>
      <ion-toolbar>
        <ion-button expand="block" color="danger" @click="logout">
          <ion-icon :icon="logOutOutline" slot="start"></ion-icon>
          Logout
        </ion-button>
      </ion-toolbar>
    </ion-footer>
  </ion-menu>
</template>

<script lang="ts">
import {defineComponent} from 'vue';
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
import {documentTextOutline, homeOutline, listOutline, logOutOutline, mapOutline, timeOutline} from 'ionicons/icons';
import {authService} from '@/services/authService';

export default defineComponent({
  name: 'SideMenu',
  components: {
    IonMenu,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonIcon,
    IonLabel,
    IonFooter,
    IonButton
  },
  setup() {
    const route = useRoute();
    const router = useRouter();
    
    const menuItems = [
      { title: 'Home', path: '/home', icon: homeOutline },
      { title: 'Map', path: '/map', icon: mapOutline },
      { title: 'List', path: '/list', icon: listOutline },
      { title: 'Historique', path: '/history', icon: timeOutline },
      { title: 'Rapports', path: '/rapports', icon: documentTextOutline }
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

    return {
      menuItems,
      isActive,
      closeMenu,
      logout,
      logOutOutline
    };
  }
});
</script>

<style scoped>
.selected {
  --background: var(--ion-color-light);
  font-weight: bold;
}
</style>