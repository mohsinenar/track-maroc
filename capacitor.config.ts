/// <reference types="@capacitor-firebase/messaging" />
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.track.maroc.mobile',
  appName: 'TrackMaroc',
  webDir: 'dist',
  android: {
    allowMixedContent: true,
    backgroundColor: '#ffffff',
  },
  plugins: {
    FirebaseMessaging: {
      // iOS only: show alarms (with sound) while the app is open.
      presentationOptions: ['badge', 'sound', 'alert'],
    },
  },
};

export default config;
