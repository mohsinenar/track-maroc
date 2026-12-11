// App-wide links. Override the privacy policy URL at build time with
// VITE_PRIVACY_POLICY_URL (see .env.production.example).
export const PRIVACY_POLICY_URL: string =
  (import.meta.env.VITE_PRIVACY_POLICY_URL as string | undefined) || 'https://trackmaroc.com/privacy';

// TrackMaroc support WhatsApp number, international format without "+".
export const SUPPORT_WHATSAPP_NUMBER = '212662244939';

export function whatsAppSupportUrl(message = ''): string {
  return `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
