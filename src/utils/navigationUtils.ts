
import { actionSheetController, alertController, getPlatforms, IonicVue, menuController, modalController, popoverController, toastController } from '@ionic/vue';

export default async function closeAllOverlays() {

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

}