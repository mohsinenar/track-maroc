<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title size="small">Connexion</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <div class="login-container">
        <h2>Bienvenue</h2>
        <ion-card>
          <ion-card-content>
            <form @submit.prevent="handleLogin">
              <ion-item>
                <ion-label position="floating">E-mail</ion-label>
                <ion-input v-model="email" type="email" required></ion-input>
              </ion-item>

              <ion-item>
                <ion-label position="floating">Mot de passe</ion-label>
                <ion-input v-model="password" type="password" required></ion-input>
              </ion-item>

              <ion-button type="submit" expand="block" class="ion-margin-top">
                <ion-spinner v-if="isLoading" name="crescent"></ion-spinner>
                <span v-else>Se connecter</span>
              </ion-button>
            </form>

            <ion-text color="danger" v-if="error">
              <p class="ion-text-center">{{ error }}</p>
            </ion-text>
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
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonPage,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
  toastController,
  useIonRouter
} from '@ionic/vue';
import {authService} from '@/services/authService';
import initializePush from '@/services/pushNotificationService';
export default defineComponent({
  name: 'LoginPage',
  components: {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonItem,
    IonLabel,
    IonInput,
    IonCard,
    IonCardContent,
    IonText,
    IonSpinner
  },
  setup() {
    const email = ref('Porecarriere@geo.com');
    const password = ref('2323');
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
        const user = await authService.login({
          email: email.value,
          password: password.value
        });
        await initializePush(ionRouter);
        ionRouter.push('/home');
      } catch (err: any) {
        error.value = err.message || 'Login failed. Please check your credentials.';
        await presentToast(error.value);
      } finally {
        isLoading.value = false;
      }
    };

    return {
      email,
      password,
      error,
      isLoading,
      handleLogin
    };
  }
});
</script>

<style scoped>
.login-container {
  max-width: 400px;
  margin: 0 auto;
  padding: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
</style>