<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button></ion-menu-button>
        </ion-buttons>
        <ion-title size="small">Abonnement</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <ion-list>
        <ion-item v-for="(car, idx) in flattenedCars" :key="idx" lines="full">
          <ion-avatar slot="start">
            <ion-icon :icon="carSharp" size="large" color="danger"></ion-icon>
          </ion-avatar>
          <ion-label>
            <h2>{{ car.name }}/ {{ getProgressValue(car.device_data) }}</h2>
            <ion-progress-bar :color="getSubscriptionColor(car.device_data?.sim_expiration_date)" :value="getProgressValue(car.device_data)"></ion-progress-bar>
            <div class="ion-justify-content-between" style="display: flex; margin-top: 8px;">
              <ion-label>{{ formatExpirationDate(car.device_data?.sim_activation_date) }} -> {{ formatExpirationDate(car.device_data?.sim_expiration_date) }}</ion-label>
              <ion-label :color="getSubscriptionColor(car.device_data?.sim_expiration_date)">
                {{ getDaysRemaining(car.device_data?.sim_expiration_date) }}
              </ion-label>
            </div>
          </ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useCarStore } from '@/stores/carStore';
import {
  IonAvatar,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonPage,
  IonProgressBar,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/vue';
import {
  carOutline,
  carSharp
} from 'ionicons/icons';

const carStore = useCarStore();

onMounted(() => {
  if (!carStore.groups?.length) carStore.fetchCars();
});

// Flatten all cars from all groups into a single array
const flattenedCars = computed(() => {
  if (!carStore.groups || !Array.isArray(carStore.groups)) {
    return [];
  }
  
  return carStore.groups.reduce((acc, group) => {
    if (group.items && Array.isArray(group.items)) {
      return [...acc, ...group.items];
    }
    return acc;
  }, []);
});

const formatExpirationDate = (dateString) => {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    // Format as D/M/YYYY
    const day = date.getDate();
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  } catch (e) {
    return 'N/A';
  }
};

const getDaysRemaining = (expirationDate) => {
  if (!expirationDate) return 'N/A';
  
  try {
    const expDate = new Date(expirationDate);
    const today = new Date();
    
    // Calculate difference in days
    const diffTime = expDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return `${diffDays} Jours`;
  } catch (e) {
    return 'N/A';
  }
};

// Calculate progress value (0-1) for ion-progress-bar
const getProgressValue = (device_data) => {
  if (!device_data?.sim_expiration_date) return 0;
  
  try {
    const startDate = new Date(device_data.sim_activation_date);
    const expDate = new Date(device_data.expirationDate);
    const today = new Date();
    
    // If already expired
    if (expDate < today) {
      return 0;
    }
    
    
    const totalDuration = expDate.getTime() - startDate.getTime();
    // Time elapsed since start in milliseconds
    const elapsedDuration = today.getTime() - startDate.getTime();
    
    if (elapsedDuration < 0) {
      return 1;
    }
    
    const progress = 1 - (elapsedDuration / totalDuration);
    
    return Math.max(0, Math.min(1, progress));
  } catch (e) {
    console.error("Erreur lors du calcul de la progression:", e);
    return 0;
  }
};

const getSubscriptionColor = (expirationDate) => {
  if (!expirationDate) return 'medium';
  
  try {
    const expDate = new Date(expirationDate);
    const today = new Date();
    
    if (expDate < today) {
      return 'danger';
    }
    
    const diffTime = expDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays <= 60) {
        return 'warning';
        } 
    if (diffDays <= 30) {
      return 'danger';
    } else {
      return 'success';
    }
  } catch (e) {
    return 'success';
  }
};
</script>
 
<style scoped>
.subscription-list {
  padding: 0;
  background: transparent;
}

.subscription-item {
  --padding-start: 16px;
  --padding-end: 16px;
  --inner-padding-end: 0;
  margin-bottom: 4px;
}

.car-icon-container {
  background: #f5f5f5;
  border-radius: 8px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
}

.car-icon {
  color: #e91e63;
  font-size: 24px;
}

.subscription-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  width: 100%;
}

.car-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.subscription-progress {
  display: flex;
  align-items: center;
  margin-bottom: 6px;
}

.progress-dot {
  width: 10px;
  height: 10px;
  background-color: #000;
  border-radius: 50%;
  margin-right: 8px;
}

.progress-bar {
  flex: 1;
  height: 4px;
  background-color: #e0e0e0;
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: #4CAF50;
  border-radius: 2px;
}

.subscription-details {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.expiration-date {
  font-size: 14px;
  color: #666;
}

.days-remaining {
  font-size: 14px;
  font-weight: 500;
}

.subscription-good {
  color: #e91e63;
}

.subscription-warning {
  color: #ff9800;
}

.subscription-expired {
  color: #f44336;
}
</style>
