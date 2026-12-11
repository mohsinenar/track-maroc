import { FirebaseMessaging } from '@capacitor-firebase/messaging';
import type { Router } from 'vue-router';
import { apiClient } from './apiClient';
import { authService } from './authService';
import { registerDeviceToken } from './convexNotifications';
import closeAllOverlays from '@/utils/navigationUtils';

// @capacitor-firebase/messaging returns a Firebase (FCM) token on both Android
// and iOS. @capacitor/push-notifications returned a raw APNs token on iOS,
// which Firebase rejects and Convex would then delete.

async function sendTokenToBackends(token: string): Promise<void> {
  try {
    const authToken = await authService.getToken();
    await apiClient.post(
      `/fcm_token?user_api_hash=${encodeURIComponent(authToken ?? '')}`,
      { token }
    );
  } catch (err) {
    console.error('Échec de l\'envoi du token FCM au backend', err);
  }

  try {
    const userEmail = await authService.getEmail();
    if (userEmail) {
      await registerDeviceToken(userEmail, token);
      console.log('Convex token registration success');
    }
  } catch (err) {
    console.error('Échec de l\'enregistrement du jeton sur Convex :', err);
  }
}

export async function stopPushListeners(): Promise<void> {
  await FirebaseMessaging.removeAllListeners();
}

export default async function initializePush(router: Router) {
  await FirebaseMessaging.removeAllListeners();

  // Firebase rotates tokens from time to time; keep both backends up to date.
  await FirebaseMessaging.addListener('tokenReceived', async ({ token }) => {
    console.log('Push token refreshed');
    await sendTokenToBackends(token);
  });

  await FirebaseMessaging.addListener('notificationReceived', ({ notification }) => {
    console.log('Push received: ', notification);
  });

  await FirebaseMessaging.addListener('notificationActionPerformed', async () => {
    await closeAllOverlays();
    router.push('/events');
  });

  const permission = await FirebaseMessaging.requestPermissions();
  if (permission.receive !== 'granted') {
    console.error('Autorisation des notifications push non accordée');
    return;
  }

  try {
    const { token } = await FirebaseMessaging.getToken();
    console.log('Push registration success');
    await sendTokenToBackends(token);
  } catch (err) {
    console.error('Erreur d\'enregistrement : ', err);
  }
}
