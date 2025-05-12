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
            <ion-button fill="clear" size="small">Voir les détails</ion-button>
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts">
import {defineComponent, ref} from 'vue';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonMenuButton,
  IonPage,
  IonTitle,
  IonToolbar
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
    // Données fictives - dans une vraie application, cela viendrait d'une API
    const rapports = ref([
      {
        title: 'Rapport mensuel',
        date: '10 Avril 2025',
        content: 'Résumé des activités mensuelles et suivi des progrès.'
      },
      {
        title: 'Statut hebdomadaire',
        date: '15 Avril 2025',
        content: 'Mise à jour hebdomadaire du statut et résumé du suivi de localisation.'
      },
      {
        title: 'Analyse de performance',
        date: '20 Avril 2025',
        content: 'Analyse des données de suivi et des indicateurs de performance.'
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