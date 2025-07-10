import { createApp } from 'vue'
import App from './App.vue'
import router from './router';

import { actionSheetController, alertController, getPlatforms, IonicVue, menuController, modalController, popoverController, toastController } from '@ionic/vue';
import { createPinia } from 'pinia';
import { App as AppSys } from '@capacitor/app';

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

const pinia = createPinia();

const app = createApp(App)
  .use(IonicVue, {
    hardwareBackButton: true,
    swipeBackEnabled: true,
    experimentalCloseWatcher: true,

  })
  .use(pinia)
  .use(router);

router.isReady().then(() => {
  app.mount('#app');
});


AppSys.addListener('backButton', async (event) => {
  console.log('Back button pressed');
  // 1. Dismiss modal
  const modal = await modalController.getTop();
  console.log('Modal:', modal);
  if (modal) {
    await modal.dismiss();
    return;
  }

  // 2. Dismiss popover
  const popover = await popoverController.getTop();
  if (popover) {
    await popover.dismiss();
    return;
  }

  // 3. Dismiss alert
  const alert = await alertController.getTop();
  if (alert) {
    await alert.dismiss();
    return;
  }

  // 4. Dismiss toast
  const toast = await toastController.getTop();
  if (toast) {
    await toast.dismiss();
    return;
  }

  // 5. Dismiss action sheet
  const sheet = await actionSheetController.getTop();
  if (sheet) {
    await sheet.dismiss();
    return;
  }

  // 6. Close menu if open
  const isMenuOpen = await menuController.isOpen();
  if (isMenuOpen) {
    await menuController.close();
    return;
  }

  if (router.currentRoute.value.path !== '/home') {
    router.back();
  } else {
    AppSys.exitApp();
  }

});
