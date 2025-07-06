# Firebase Cloud Messaging (FCM) Configuration

This document outlines the FCM configuration implemented for push notifications in the TrackMaroc Android app.

## Configuration Overview

### Android Native Configuration

1. **Firebase Dependencies**: Added Firebase BOM and messaging dependencies to `android/app/build.gradle`
2. **Google Services**: Applied Google Services plugin for Firebase integration
3. **Permissions**: Added required FCM permissions in `AndroidManifest.xml`
4. **Services**: Configured custom `FirebaseMessagingService` for handling FCM messages
5. **Notification Channel**: Created default notification channel for Android 8.0+

### Frontend Configuration

1. **Capacitor Plugin**: Using `@capacitor/push-notifications` plugin
2. **Service Class**: Created `PushNotificationService` for managing push notifications
3. **Initialization**: Integrated push notification setup in `main.ts`

## Files Modified/Created

### Android Files
- `android/app/build.gradle` - Added Firebase dependencies
- `android/app/src/main/AndroidManifest.xml` - Added permissions and services
- `android/app/src/main/java/com/trackmaroc/android/FirebaseMessagingService.java` - Custom FCM service
- `android/app/src/main/java/com/trackmaroc/android/MainActivity.java` - Added PushNotifications plugin

### Frontend Files
- `src/services/pushNotificationService.ts` - Push notification service
- `src/main.ts` - Initialize push notifications
- `capacitor.config.ts` - Added push notification configuration

## Testing FCM Integration

### 1. Build and Run the App
```bash
# Build the web app
npm run build

# Sync with Capacitor
npx cap sync android

# Open in Android Studio
npx cap open android
```

### 2. Get FCM Token
- Run the app on a device or emulator
- Check the console logs for the FCM registration token
- The token will also be stored in localStorage with key 'fcm_token'

### 3. Test Push Notifications

#### Using Firebase Console:
1. Go to Firebase Console > Cloud Messaging
2. Click "Send your first message"
3. Enter notification title and text
4. Target: Single device
5. Paste the FCM token from step 2
6. Send the notification

#### Using curl command:
```bash
curl -X POST https://fcm.googleapis.com/fcm/send \
  -H "Authorization: key=YOUR_SERVER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "to": "FCM_TOKEN_HERE",
    "notification": {
      "title": "Test Notification",
      "body": "This is a test message from FCM"
    }
  }'
```

### 4. Verify Functionality
- **App in foreground**: Notification should appear in console and trigger `pushNotificationReceived` listener
- **App in background**: Notification should appear in system tray
- **Tap notification**: Should trigger `pushNotificationActionPerformed` listener

## Troubleshooting

### Common Issues

1. **No FCM Token Generated**
   - Check Google Services JSON file is valid
   - Verify app ID matches in google-services.json
   - Check network connectivity

2. **Notifications Not Received**
   - Verify FCM token is correct
   - Check app permissions (POST_NOTIFICATIONS for Android 13+)
   - Ensure app is not in battery optimization

3. **Build Errors**
   - Run `npx cap sync android` after changes
   - Clean and rebuild project in Android Studio

### Debug Steps

1. Check Android logs:
   ```bash
   adb logcat | grep "FCM\|Firebase\|TrackMaroc"
   ```

2. Verify Google Services:
   ```bash
   # Check if google-services.json is valid
   cat android/app/google-services.json | jq .
   ```

3. Test token generation:
   ```javascript
   // In browser console when app is running
   console.log(localStorage.getItem('fcm_token'));
   ```

## Next Steps

1. **Server Integration**: Implement server-side logic to send targeted notifications
2. **Notification Actions**: Add custom action buttons to notifications
3. **Topic Subscriptions**: Subscribe users to specific notification topics
4. **Analytics**: Track notification delivery and engagement metrics

## Security Notes

- Never commit server keys to version control
- Use Firebase Admin SDK for server-side messaging
- Implement proper token refresh handling
- Validate notification payloads on the server
