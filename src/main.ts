import { createApp } from 'vue'
import App from './App.vue'
import router from './router';

import { IonicVue} from '@ionic/vue';
import { createPinia } from 'pinia';
import { App as AppSys } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import initializePush from './services/pushNotificationService';
import { authService } from './services/authService';

/* Core CSS required for Ionic components to work properly */
import '@ionic/vue/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/vue/css/normalize.css';
import '@ionic/vue/css/structure.css';
import '@ionic/vue/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/vue/css/padding.css';
import '@ionic/vue/css/float-elements.css';
import '@ionic/vue/css/text-alignment.css';
import '@ionic/vue/css/text-transformation.css';
import '@ionic/vue/css/flex-utils.css';
import '@ionic/vue/css/display.css';

/**
 * Ionic Dark Mode
 * -----------------------------------------------------
 * For more info, please see:
 * https://ionicframework.com/docs/theming/dark-mode
 */
/* @import '@ionic/vue/css/palettes/dark.always.css'; */
/* @import '@ionic/vue/css/palettes/dark.class.css'; */
import '@ionic/vue/css/palettes/dark.system.css';

/* Theme variables */
import './theme/variables.css';
import closeAllOverlays from './utils/navigationUtils';
import cookieConsentManager from './utils/cookieConsent';
void cookieConsentManager;

const pinia = createPinia();

const app = createApp(App)
  .use(IonicVue, {
    hardwareBackButton: true,
    swipeBackEnabled: true,
    experimentalCloseWatcher: true,

  })
  .use(pinia)
  .use(router);

router.isReady().then(async () => {
  app.mount('#app');

  // Re-register push token for users who are already logged in
  if (Capacitor.isNativePlatform() && (await authService.isAuthenticated())) {
    initializePush(router).catch((err) => console.error('Push init failed at startup', err));
  }
});



// Listen to back button events
AppSys.addListener('backButton', async (event) => {
  await closeAllOverlays();
  if (router.currentRoute.value.path !== '/home') {
    router.back();
  } else {
    AppSys.exitApp();
  }
});
