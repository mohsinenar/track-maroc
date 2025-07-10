import {
  PushNotifications,
  PushNotificationSchema,
  Token,
  ActionPerformed
} from '@capacitor/push-notifications';


export default function initializePush() {
  PushNotifications.requestPermissions().then(result => {
    if (result.receive === 'granted') {
      PushNotifications.register();
    } else {
      console.error('Push notification permission not granted');
    }
  });

  // On registration
  PushNotifications.addListener('registration',
    (token: Token) => {
      console.log('Push registration success, token: ' + token.value);
      // Send token to your backend server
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
    }
  );
}
