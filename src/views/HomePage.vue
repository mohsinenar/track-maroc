<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button></ion-menu-button>
        </ion-buttons>
        <ion-title>Home</ion-title>
      </ion-toolbar>
    </ion-header>
    
    <ion-content :fullscreen="true">
      <div class="container">
        <h2>Welcome to GeoTracking App</h2>
        <p>This is the home page. You can use the menu to navigate to other sections of the app.</p>
        <ion-button @click="logout" color="danger" expand="block">
          Logout
        </ion-button>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { 
  IonPage, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent, 
  IonButtons, 
  IonMenuButton,
  IonButton,
  useIonRouter
} from '@ionic/vue';
import { authService } from '@/services/authService';

export default defineComponent({
  name: 'HomePage',
  components: {
    IonPage, 
    IonHeader, 
    IonToolbar, 
    IonTitle, 
    IonContent, 
    IonButtons, 
    IonMenuButton,
    IonButton
  },
  setup() {
    const ionRouter = useIonRouter();
    
    const logout = async () => {
      await authService.logout();
      ionRouter.push('/login');
    };
    
    return {
      logout
    };
  }
});
</script>

<style scoped>
.container {
  padding: 20px;
  text-align: center;
}
</style>
