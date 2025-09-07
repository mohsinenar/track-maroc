import {
  PushNotifications,
  PushNotificationSchema,
  Token,
  ActionPerformed
} from '@capacitor/push-notifications';
import { Router } from 'vue-router';
import { apiClient } from './apiClient';
import { authService } from './authService';

export default function initializePush(router: Router) {
  PushNotifications.requestPermissions().then(result => {
    if (result.receive === 'granted') {
      PushNotifications.register();
    } else {
      console.error('Push notification permission not granted');
    }
  });

  // On registration
  PushNotifications.addListener('registration',
    async (token: Token) => {
      console.log('Push registration success, token: ' + token.value);

      try {
        let authToken = await authService.getToken();
        const res = await apiClient.post(
          `/fcm_token?user_api_hash=${encodeURIComponent(authToken)}`,
          { token: token.value  }
        );
        console.log("done MAGIC",JSON.stringify(res))

        // Additional registration with email_tokens.php
        try {
          const userEmail = await authService.getEmail(); // Assuming this method exists
          const emailTokenUrl = `https://geotracking.prime-tv.co/email_tokens.php?action=register&email=${encodeURIComponent(userEmail)}&token=${encodeURIComponent(token.value)}`;
          const emailTokenRes = await fetch(emailTokenUrl);
          console.log('Email token registration success:', await emailTokenRes.text());
        } catch (emailErr) {
          console.error('Failed to register email token:', emailErr);
        }
      } catch (err) {
        console.error('Failed to send FCM token to backend', err);
      }
    }
  );

  // On registration error
  PushNotifications.addListener('registrationError',
    (error: any) => {
      console.error('Registration error: ', error);
    }
  );

  // On receiving notification
  PushNotifications.addListener('pushNotificationReceived',
    (notification: PushNotificationSchema) => {
      console.log('Push received: ', notification);
    }
  );

  // On tapping notification
  PushNotifications.addListener('pushNotificationActionPerformed',
    (action: ActionPerformed) => {
      console.log('Notification action performed', action);
      router.push('/notifications');
    }
  );
}
