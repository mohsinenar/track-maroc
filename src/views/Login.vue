<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Login</ion-title>
      </ion-toolbar>
    </ion-header>
    
    <ion-content :fullscreen="true">
      <div class="login-container">
        <h2>Welcome</h2>
        <ion-card>
          <ion-card-content>
            <form @submit.prevent="handleLogin">
              <ion-item>
                <ion-label position="floating">Email</ion-label>
                <ion-input v-model="email" type="email" required></ion-input>
              </ion-item>
              
              <ion-item>
                <ion-label position="floating">Password</ion-label>
                <ion-input v-model="password" type="password" required></ion-input>
              </ion-item>
              
              <ion-button type="submit" expand="block" class="ion-margin-top">
                <ion-spinner v-if="isLoading" name="crescent"></ion-spinner>
                <span v-else>Login</span>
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
import { defineComponent, ref } from 'vue';
import { 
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
  IonSpinner,
  useIonRouter,
  toastController
} from '@ionic/vue';
import { authService } from '@/services/authService';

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
        await authService.login({
          email: email.value,
          password: password.value
        });
        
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