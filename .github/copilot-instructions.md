## Copilot / AI agent instructions — TrackMaroc (Ionic + Vue + Pinia + Capacitor)

Welcome! This project is primarily a mobile app built with Ionic + Vue 3, Pinia, Capacitor and Leaflet maps.
The sections below summarize the most important patterns, workflows, and examples to help AI agents be immediately helpful.

---

### Big picture
- UI: `src/views` (page-level) + `src/components` for smaller bits. `App.vue` manages global tabs and a side menu.
- State: `Pinia` stores in `src/stores` (use `useXStore()` to access). Stores provide fetch actions like `fetchCars()`, `fetchAlerts()`.
- Networking: `src/services/apiClient.ts` (CapacitorHttp) — preferred for mobile-compatible HTTP calls. `axiosClient.ts` exists but is not used widely.
- Auth: `src/services/authService.ts` — tokens are persisted using Capacitor `Preferences` with key `auth_token` and used as `user_api_hash` in API calls.
- Maps: `@vue-leaflet/vue-leaflet` with map configuration in `src/config/mapConfig.ts`.
- Mobile features: Capacitor (Push Notifications, Preferences, App lifecycle). Android platform present in `/android/`.

---

### Key developer workflows & commands
- Run in web dev: `npm run dev` (vite dev server).
- Local typecheck + build: `npm run build` (runs `vue-tsc` then `vite build` — output goes to `dist`).
- Preview site: `npm run preview`.
- Unit tests: `npm run test:unit` (vitest). E2E tests: `npm run test:e2e` (cypress headless). For interactive e2e: `npx cypress open`.
- Lint: `npm run lint`.
- Android deploy (typical, discoverable): after `npm run build`, run `npx cap sync` or `npx cap sync android` and open with `npx cap open android` (or: run `./gradlew` from `/android`).
- Debugging on device: use Android Studio or `adb logcat` for Capacitor apps.

---

### Naming & code structure conventions
- Files: `src/views/*` (page components) and `src/components/*` (UI components). Use PascalCase file names.
- Import Ion components per-file (do not rely on global registration). Example in `AlertSettingsModal.vue`.
- `script setup lang="ts"` style is used project-wide.

---

### API & auth patterns (critical)
- Use `authService.getToken()` to fetch `user_api_hash` and pass it to API calls. Example (store pattern):
  - `const token = await authService.getToken();`
  - `const response = await apiClient.get('/get_alerts', { params: { user_api_hash: token } });`
- API responses are not standard HTTP codes: the JSON often includes `status: 1` for success and `status: 0` for error; data frequently lives under `response.items`.
- POST usage example (from `AlertSettingsModal.vue`):
  - `const response = await apiClient.post('/edit_alert', { user_api_hash: token, alert_id: props.alert.id, ...editableAlert });`
- `apiClient` uses CapacitorHttp so it’s the right choice for mobile (Capacitor), rather than relying on `axiosClient` which is present but not used.

---

### UI & UX patterns
- Overlay/back-button handling: use `closeAllOverlays()` from `src/utils/navigationUtils.ts` to dismiss modals/popovers/alerts/toasts and do correct back navigation behavior.
- Ion components follow `v-model` and `@ionChange` events — don’t mix web/native input APIs; use `IonToggle`, `IonInput`, `IonSelect` etc.
- Alerts/notifications use Push notifications via `src/services/pushNotificationService.ts`. Token registration calls `apiClient.post('/fcm_token?user_api_hash=...')`.

---

### Pinia store conventions
- Stores use `defineStore()` and expose values + actions. Example: `useAlertStore` with `fetchAlerts()` and `toggleAlert()`.
- `App.vue` polls `carStore.fetchCars()` every 5 seconds. Be mindful of this when adding background fetches.

---

### Error handling & messages
- Many files (stores, components) decode messy API messages using a `getErrorMessage` function which looks for `message` in multiple shapes and decodes HTML entities — reuse it for consistent UX.

---

### Map & animation patterns
- Map components use `@vue-leaflet/vue-leaflet` (`LMap`, `LMarker`, `LPolyline`). Component `CarMap.vue` contains a robust moving-marker animation; follow it for real-time movement.

---

### Tests, CI & tips
- Unit tests run with `vitest` (config in `vite.config.ts`), use JSDOM environment.
- E2E tests use `cypress` and may require a running dev server to test.
- For local dev on devices, `npm run build` → `npx cap sync` → open in Android Studio.

---

### Quick gotchas & guidance
- Prefer `apiClient` (CapacitorHttp) and always include `user_api_hash` token in API calls.
- API responses use `status` and `items` — do not assume an `array` for success; handle both `Array` and `response.items.data` formats.
- `axiosClient.ts` header contains a likely incorrect `Content-Type` value; avoid using it unless you fix it.
- Reuse `getErrorMessage` where possible, or extract to `src/utils/apiError.ts` for DRYness.

---

If anything is unclear or you want more details, tell me which area you'd like to expand (mobile builds, API integration, test flows, or component patterns) and I’ll iterate on this doc. ✅
