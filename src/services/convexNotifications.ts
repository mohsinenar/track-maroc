import { Preferences } from '@capacitor/preferences';

const FCM_TOKEN_KEY = 'fcm_token';
const CONVEX_SITE_URL = (import.meta.env.VITE_CONVEX_SITE_URL as string | undefined)?.replace(/\/$/, '');

async function post(path: string, body: Record<string, string>): Promise<void> {
  if (!CONVEX_SITE_URL) {
    console.error('VITE_CONVEX_SITE_URL is not set; skipping notification ' + path);
    return;
  }
  const res = await fetch(`${CONVEX_SITE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${path} failed: ${res.status} ${await res.text()}`);
}

export async function registerDeviceToken(email: string, token: string): Promise<void> {
  await post('/register', { email, token });
  await Preferences.set({ key: FCM_TOKEN_KEY, value: token });
}

export async function unregisterDeviceToken(): Promise<void> {
  const { value: token } = await Preferences.get({ key: FCM_TOKEN_KEY });
  if (!token) return;
  try {
    await post('/unregister', { token });
  } finally {
    await Preferences.remove({ key: FCM_TOKEN_KEY });
  }
}
