# Project Guidelines

## Code Style
- Use Vue 3 Composition API with `script setup lang="ts"`.
- Keep page-level components in `src/views` and reusable UI in `src/components`.
- Use PascalCase for Vue component files.
- Import Ionic components in each file (no global Ionic component registration).

## Architecture
- Stack: Ionic Vue + Vue 3 + Pinia + Capacitor + Leaflet (`@vue-leaflet/vue-leaflet`).
- Root layout and app-level polling live in `src/App.vue`.
- Routing and auth guard are in `src/router/index.ts` (`meta.requiresAuth` + token check).
- State lives in Pinia stores under `src/stores` (`carStore`, `alertStore`, `eventStore`).
- Networking should use `src/services/apiClient.ts` (CapacitorHttp wrapper), not `src/services/axiosClient.ts`.
- Auth token is persisted via Capacitor Preferences in `src/services/authService.ts` under key `auth_token`; send it to backend as `user_api_hash`.
- Map defaults and constants are in `src/config/mapConfig.ts`.

## Build And Test
- Install deps: `npm install`
- Web dev server: `npm run dev`
- Typecheck + production build: `npm run build`
- Preview built app: `npm run preview`
- Lint: `npm run lint`
- Unit tests (Vitest): `npm run test:unit`
- E2E tests (Cypress headless): `npm run test:e2e`
- E2E interactive: `npx cypress open`
- Typical Android flow: `npm run build` -> `npx cap sync android` -> `npx cap open android`

## Conventions
- Always fetch token using `authService.getToken()` and include `user_api_hash` in API params/body.
- API success/failure is often encoded in JSON (`status: 1`/`0`), not only HTTP status.
- Response shapes vary by endpoint. Common patterns include:
  - direct arrays
  - `response.items.alerts`
  - `response.items.data`
- Follow existing error-message extraction pattern (`getErrorMessage`) used in stores/components.
- For overlay/back-button behavior, use `closeAllOverlays()` from `src/utils/navigationUtils.ts`.
- `src/views/CarMap.vue` is the reference implementation for real-time map marker movement.

## Pitfalls And Gotchas
- Do not switch new API calls to `axiosClient.ts` unless you first fix and validate it for mobile usage.
- Be mindful that `carStore.fetchCars()` is polled every 5 seconds from `App.vue`; avoid adding overlapping high-frequency polling without need.
- Push notification registration logic depends on Capacitor platform behavior and external endpoints; keep robust error handling.

## Link-First Docs
- Project overview and baseline setup: `README.md`
- Backend/API schema snapshot: `api-docs.json`
- Route/auth patterns: `src/router/index.ts`
- Store patterns: `src/stores/alertStore.ts`, `src/stores/carStore.ts`, `src/stores/eventStore.ts`
- Mobile config: `capacitor.config.ts` and `android/`

If a task is specific to one area (for example tests, maps, or Android), prefer adding area-scoped instructions via `.github/instructions/*.instructions.md` with `applyTo` globs instead of expanding this global file.
