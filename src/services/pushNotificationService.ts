import {
  PushNotifications,
  PushNotificationSchema,
  Token,
  ActionPerformed
} from '@capacitor/push-notifications';
import { apiClient } from './apiClient';
import { authService } from './authService';
import closeAllOverlays from '@/utils/navigationUtils';
import { useEventStore } from '@/stores/eventStore';

// const eventStore = useEventStore();

export default async function initializePush(router: any) {
  await PushNotifications.removeAllListeners();
  
  await PushNotifications.requestPermissions().then(result => {
    if (result.receive === 'granted') {
      PushNotifications.register();
    } else {
      console.error('Autorisation des notifications push non accordée');
    }
  });

  // On registration
  await PushNotifications.addListener('registration',
    async (token: Token) => {
      console.log('Push registration success, token: ' + token.value);

      try {
        let authToken = await authService.getToken();
        const res = await apiClient.post(
          `/fcm_token?user_api_hash=${encodeURIComponent(authToken)}`,
          { token: token.value  }
        );
        try {
          const userEmail = await authService.getEmail(); // Assuming this method exists
          const emailTokenUrl = `https://notification.m2webgps.com/email_tokens.php?action=register&email=${encodeURIComponent(userEmail)}&token=${encodeURIComponent(token.value)}`;
          const emailTokenRes = await fetch(emailTokenUrl);
          console.log('Email token registration success:', await emailTokenRes.text());
        } catch (emailErr) {
          console.error('Échec de l\'enregistrement du jeton e-mail :', emailErr);
        }
      } catch (err) {
        console.error('Échec de l\'envoi du token FCM au backend', err);
      }
    }
  );

  // On registration error
 await PushNotifications.addListener('registrationError',
    (error: any) => {
      console.error('Erreur d\'enregistrement : ', error);
    }
  );

  // On receiving notification
  await PushNotifications.addListener('pushNotificationReceived',
    (notification: PushNotificationSchema) => {
      console.log('Push received: ', notification);
    }
  );

  await PushNotifications.addListener('pushNotificationActionPerformed', async (notification: ActionPerformed) => {
    await closeAllOverlays();
   // await eventStore.fetchEvents();
    router.push('/events');
    
 
  });
}
