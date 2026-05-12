<template>
  <ion-page>
    <ion-content class="ion-padding">
      <div class="login-container">
        <div class="logo-container">
          <img :src="ParkingIcon" alt="Logo" class="app-logo" />
        </div>
        
        <h1 class="welcome-text">Bienvenue</h1>
        <p class="subtitle">Connectez-vous pour accéder à votre compte</p>
        
        <ion-card class="login-card">
          <ion-card-content>
            <form @submit.prevent="handleLogin">
              <ion-item lines="full" class="custom-input">
                <ion-label position="stacked">Adresse email</ion-label>
                <ion-input fill="outline" v-model="email" type="email" required autocomplete="email"></ion-input>
              </ion-item>

              <ion-item lines="full" class="custom-input">
                <ion-label position="stacked">Serveur (IP ou domaine)</ion-label>
                <ion-input fill="outline" v-model="server" placeholder="trackmaroc.com" required></ion-input>
              </ion-item>

              <ion-item lines="full" class="custom-input">
                <ion-label position="stacked">Mot de passe</ion-label>
                <ion-input fill="outline" v-model="password" type="password" required autocomplete="current-password"></ion-input>
              </ion-item>
              


              <ion-button type="submit" expand="block" class="login-button" :disabled="isLoading">
                <ion-spinner v-if="isLoading" name="crescent"></ion-spinner>
                <span v-else>Se connecter</span>
              </ion-button>
            </form>

            <ion-text color="danger" v-if="error">
              <p class="error-message">{{ error }}</p>
            </ion-text>
          </ion-card-content>
        </ion-card>
        
        <div class="version-info">
          <ion-text color="medium">v1.0.0</ion-text>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {ref} from 'vue';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonInput,
  IonItem,
  IonLabel,
  IonPage,
  IonSpinner,
  IonText,
  toastController,
  useIonRouter
} from '@ionic/vue';
import {authService} from '@/services/authService';
import initializePush from '@/services/pushNotificationService';
import ParkingIcon from '@/assets/icons/geotrack-logo.png?url';


const email = ref('');
const password = ref('');
const server = ref('trackmaroc.com');
const error = ref('');
const isLoading = ref(false);
const ionRouter = useIonRouter();

const presentToast = async (message: string, color: string = 'danger') => {
  const toast = await toastController.create({
    message: message,
    duration: 3000,
    position: 'bottom',
    color: color
  });
  await toast.present();
};

const handleLogin = async () => {
  error.value = '';
  isLoading.value = true;

  try {
    await authService.setServerUrl(server.value);
    const user = await authService.login({
      email: email.value,
      password: password.value
    });
    await initializePush(ionRouter);
    
    // Show success toast before navigation
    await presentToast('Connexion réussie', 'success');
    ionRouter.push('/home');
  } catch (err: any) {
    error.value = err.message || 'La connexion a échoué. Veuillez vérifier vos identifiants.';
    await presentToast(error.value);
  } finally {
    isLoading.value = false;
  }
};


</script>

<style scoped>
.login-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 0 24px;
  max-width: 420px;
  margin: 0 auto;
}

.logo-container {
  display: flex;
  justify-content: center;
  margin-bottom: 24px;
}

.app-logo {
  width: 120px;
  height: auto;
  animation: fadeIn 1s ease-in-out;
}

.welcome-text {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 8px;
  text-align: center;
  color: var(--ion-color-dark);
}

.subtitle {
  text-align: center;
  color: var(--ion-color-medium);
  margin-bottom: 32px;
  font-size: 16px;
}

.login-card {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border-radius: 16px;
  margin: 0;
}

.custom-input {
  --padding-start: 0;
  --border-color: transparent;
  --highlight-color: var(--ion-color-primary);
  margin-bottom: 16px;
}

.remember-forgot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  font-size: 14px;
}

.forgot-password {
  cursor: pointer;
}

.login-button {
  --border-radius: 10px;
  height: 48px;
  font-weight: 600;
  margin-top: 8px;
  --box-shadow: 0 4px 12px rgba(var(--ion-color-primary-rgb), 0.35);
}

.error-message {
  text-align: center;
  font-size: 14px;
  margin-top: 16px;
}

.version-info {
  text-align: center;
  margin-top: 32px;
  font-size: 12px;
}

@keyframes fadeIn {
  0% {
    opacity: 0;
    transform: translateY(-10px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Dark mode adjustments */
@media (prefers-color-scheme: dark) {
  .login-card {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  }
}
</style>