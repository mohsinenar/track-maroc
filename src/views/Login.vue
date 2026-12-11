<template>
  <div class="login-page">
    <div class="login-card">
      <div class="brand">
        <img :src="ParkingIcon" alt="Track Maroc logo" class="app-logo" />
        <h1>Bienvenue</h1>
      </div>

      <p class="subtitle">Connectez-vous pour accéder à votre compte</p>

      <form @submit.prevent="handleLogin" class="login-form">
        <label class="field">
          <span>Serveur (IP ou domaine)</span>
          <input
            v-model="server"
            type="text"
            placeholder="trackmaroc.com"
            required
          />
        </label>

        <label class="field">
          <span>Adresse email</span>
          <input
            v-model="email"
            type="email"
            placeholder="email@exemple.com"
            autocomplete="email"
            required
          />
        </label>

        <label class="field">
          <span>Mot de passe</span>
          <input
            v-model="password"
            type="password"
            placeholder="Mot de passe"
            autocomplete="current-password"
            required
          />
        </label>

        <button class="login-button" type="submit" :disabled="isLoading">
          {{ isLoading ? 'Connexion...' : 'Se connecter' }}
        </button>

        <p class="error-message" v-if="error">{{ error }}</p>
      </form>

      <p class="version-info" v-if="appVersion">v{{ appVersion }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { Capacitor } from '@capacitor/core';
import { authService } from '@/services/authService';
import initializePush from '@/services/pushNotificationService';
import { getAppVersion } from '@/utils/appVersion';
import ParkingIcon from '@/assets/icons/geotrack-logo.png?url';

const email = ref('');
const password = ref('');
const server = ref('trackmaroc.com');
const error = ref('');
const isLoading = ref(false);
const router = useRouter();
const appVersion = ref('');

onMounted(async () => {
  appVersion.value = await getAppVersion();
});

const handleLogin = async () => {
  error.value = '';
  isLoading.value = true;

  try {
    await authService.setServerUrl(server.value);
    await authService.login({
      email: email.value,
      password: password.value
    });

    if (Capacitor.isNativePlatform()) {
      // A push setup failure must not block the login itself.
      initializePush(router).catch((err) => console.error('Push init failed after login', err));
    }
    router.push('/home');
  } catch (err: any) {
    error.value = err?.message || 'La connexion a échoué. Veuillez vérifier vos identifiants.';
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: radial-gradient(circle at top, rgba(2, 81, 137, 0.16), transparent 40%),
    linear-gradient(180deg, #eef6fb 0%, #f8fbff 100%);
}

.login-card {
  width: 100%;
  max-width: 420px;
  background: #ffffff;
  border-radius: 24px;
  padding: 1px 10px;
  box-shadow: 0 24px 80px rgba(14, 54, 96, 0.12);
  border: 1px solid rgba(15, 84, 166, 0.08);
}

.brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  margin-bottom: 24px;
}

.app-logo {
  width: 110px;
  height: auto;
  animation: fadeIn 0.9s ease-in-out;
}

.brand h1 {
  font-size: 1.95rem;
  font-weight: 700;
  margin: 0;
  color: #072a4c;
  text-align: center;
}

.subtitle {
  text-align: center;
  color: #5e6d82;
  margin-bottom: 30px;
  line-height: 1.55;
}

.login-form {
  display: grid;
  gap: 18px;
}

.field {
  display: grid;
  gap: 10px;
  font-size: 0.95rem;
  color: #33475b;
}

.field span {
  font-weight: 600;
}

.field input {
  width: 100%;
  min-height: 48px;
  padding: 12px 14px;
  border: 1px solid #d9dde3;
  border-radius: 14px;
  background: #f9fbfd;
  color: #142837;
  font-size: 1rem;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.field input:focus {
  border-color: #1474ff;
  box-shadow: 0 0 0 4px rgba(20, 116, 255, 0.12);
  background: #ffffff;
}

.login-button {
  width: 100%;
  min-height: 52px;
  border: none;
  border-radius: 14px;
  background: #1474ff;
  color: #ffffff;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.login-button:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 16px 30px rgba(20, 116, 255, 0.2);
}

.login-button:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.error-message {
  margin: 0;
  color: #d64550;
  font-size: 0.95rem;
  text-align: center;
}

.version-info {
  margin-top: 24px;
  text-align: center;
  color: #8f9aac;
  font-size: 0.85rem;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-color-scheme: dark) {
  .login-page {
    background: #071923;
  }

  .login-card {
    background: #0f1e33;
    border-color: rgba(255, 255, 255, 0.08);
    box-shadow: 0 24px 80px rgba(0, 0, 0, 0.35);
  }

  .brand h1,
  .field span,
  .subtitle,
  .field input,
  .version-info {
    color: #e6f1ff;
  }

  .field input {
    background: #122239;
    border-color: #22304b;
    color: #e8f4ff;
  }

  .login-button {
    background: #3c82ff;
  }
}
</style>