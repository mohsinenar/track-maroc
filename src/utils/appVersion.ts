import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

/**
 * The version shown to users. On a device this is the installed build's own
 * version (Android versionName / iOS CFBundleShortVersionString). Both are
 * generated from package.json, which is the single source of truth.
 */
export async function getAppVersion(): Promise<string> {
  if (Capacitor.isNativePlatform()) {
    try {
      return (await App.getInfo()).version;
    } catch (err) {
      console.error('Unable to read native app version', err);
    }
  }
  return __APP_VERSION__;
}
