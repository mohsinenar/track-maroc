<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button></ion-menu-button>
        </ion-buttons>
        <ion-title>Rapports</ion-title>
      </ion-toolbar>
    </ion-header>
    
    <ion-content :fullscreen="true">
      <div class="rapports-container">
        <h2>Rapports</h2>
        
        <ion-card v-for="(rapport, index) in rapports" :key="index">
          <ion-card-header>
            <ion-card-title>{{ rapport.title }}</ion-card-title>
            <ion-card-subtitle>{{ rapport.date }}</ion-card-subtitle>
          </ion-card-header>
          
          <ion-card-content>
            <p>{{ rapport.content }}</p>
            <ion-button fill="clear" size="small">View Details</ion-button>
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue';
import { 
  IonPage, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent,
  IonButtons,
  IonMenuButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonButton
} from '@ionic/vue';

export default defineComponent({
  name: 'RapportsPage',
  components: {
    IonPage, 
    IonHeader, 
    IonToolbar, 
    IonTitle, 
    IonContent,
    IonButtons,
    IonMenuButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonButton
  },
  setup() {
    // Mock data - in a real app, this would come from an API
    const rapports = ref([
      { 
        title: 'Monthly Report', 
        date: 'April 10, 2025',
        content: 'Summary of monthly activities and progress tracking.'
      },
      { 
        title: 'Weekly Status', 
        date: 'April 15, 2025',
        content: 'Weekly status update and location tracking summary.'
      },
      { 
        title: 'Performance Analysis', 
        date: 'April 20, 2025',
        content: 'Analysis of tracking data and performance metrics.'
      }
    ]);

    return {
      rapports
    };
  }
});
</script>

<style scoped>
.rapports-container {
  padding: 20px;
}
</style>