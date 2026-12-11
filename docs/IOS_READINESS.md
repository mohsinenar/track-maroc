# iOS Readiness Review & Plan

_Last reviewed: 2026-12-05_

**Verdict: Not ready for iOS.** There is no iOS project yet, and four issues each block a release on their own. Most of the code (Ionic/Vue, Leaflet, Convex) carries over unchanged.

## Findings

| # | Severity | Area | Problem | Fix |
|---|---|---|---|---|
| 1 | 🔴 Blocker | Project | There is no `ios/` folder and `@capacitor/ios` is not installed. iOS builds need macOS and Xcode; development happens on Linux. | Install `@capacitor/ios@7.2.0` and run `npx cap add ios`. Build on a Mac or a cloud Mac (Codemagic, GitHub Actions macOS runner, Ionic Appflow). |
| 2 | 🔴 Blocker | Push | On iOS, `@capacitor/push-notifications` returns an **Apple push token, not a Firebase token**. Convex would send it to Firebase, Firebase would reject it as invalid, and Convex would **delete it**, so iOS users would never get alarms. The GPS server's `/fcm_token` would receive the wrong token type too. | Switch to `@capacitor-firebase/messaging`, which returns a Firebase token on both platforms. Register an iOS app in Firebase project `geotracking-maroc`, add `GoogleService-Info.plist`, and upload an Apple push key (.p8) to Firebase. In Xcode, enable the Push Notifications and Background Modes → Remote notifications capabilities. In `convex/push.ts`, add `apns: { payload: { aps: { sound: "default" } } }` so alarms make a sound. |
| 3 | 🔴 Blocker | Network | Every API call uses plain `http://` (`src/services/apiClient.ts:7`, `src/services/axiosClient.ts:4`), and users can type in any server IP. iOS blocks unencrypted HTTP by default, so login would fail. | Put HTTPS on `trackmaroc.com` (strongly recommended). Also add `NSAllowsArbitraryLoads` to `Info.plist`, explaining to Apple's reviewers that users connect to their own GPS servers by IP. |
| 4 | 🔴 Blocker | Review §2.1 / §4.2.6 | Apple reviewers need a **demo account** with real vehicles on a live server. Apps built from the same tracking platform as many other companies get rejected under §4.2.6 unless the company that runs the service publishes them. | Submit from an **Organization** Apple Developer account in TrackMaroc's name ($99/year, needs a D-U-N-S number). Give the reviewers a demo login, and put the server name and the login in the review notes. |
| 5 | 🟠 High | Integrity | `src/utils/cookieConsent.ts` and the comment in `index.html` do nothing. They are placeholders filled with compliance keywords (`deletePersonalData()` just returns `true`). They only fool keyword scanners, and a reviewer or auditor who notices them will trust the app less. | Delete them and replace them with the real items in #6. |
| 6 | 🟠 High | Privacy §5.1 | There is no privacy policy link in the app, and the App Store Connect privacy answers aren't prepared. | Write a privacy policy page and link to it from the side menu and from App Store Connect. Declare: email address, vehicle location (linked to the user), device push token, Firebase. Add `PrivacyInfo.xcprivacy` to declare on-device storage (UserDefaults, used by Preferences). |
| 7 | 🟠 High | Legal | Map tiles are taken straight from `mt0.google.com` (`src/components/MapLayers.vue:48-66`), which breaks Google's terms of use. Apple may ask about it under §5.2, and Google can block the requests at any time. | Switch to a licensed tile provider: Google's Map Tiles API with a key, MapTiler, Esri, or OpenStreetMap through a paid tile provider. |
| 8 | 🟡 Medium | Account §5.1.1(v) | There is no in-app account deletion. Probably fine, because users can't sign up in the app (dealers create the accounts). | Say so explicitly in the review notes. Optionally add a "Delete my account" item that opens a request through WhatsApp or email. |
| 9 | 🟡 Medium | Behaviour | Some links might not open from inside the app on iOS: `window.open` with `sms:` (`src/components/CommandListModal.vue:92`) and the WhatsApp and Waze links. | Test on a real device. If they fail, use `@capacitor/app-launcher` or `@capacitor/browser`. |
| 10 | 🟡 Medium | Release hygiene | The version is `0.0.1` in `package.json`, but the login screen shows `v1.0.0` hardcoded. There are no iOS icons or launch screens. | Use one version for both stores and display it from that single value. Generate iOS icons and splash screens with `npx capacitor-assets generate --ios`. |
| 11 | 🟢 Low | UX | The notch and home-indicator areas haven't been checked. | Check the screen layout on an iPhone 15/16 simulator. |

### Already fine for iOS
- No in-app purchase. The Subscriptions screen only displays SIM dates, so the §3.1.1 payment rule doesn't apply.
- No third-party login, so §4.8 doesn't require Sign in with Apple.
- The app doesn't use the phone's location, so it needs no location permission text.
- Notifications show while the app is open on iOS, thanks to `presentationOptions` in `capacitor.config.ts`. iOS behaves better than Android here.

## Plan

### Phase 0: Accounts and infrastructure (owner)
- [ ] Get an Apple Developer account as an **Organization**, plus access to a Mac or a cloud Mac service.
- [ ] Enable HTTPS on `trackmaroc.com`.
- [ ] Create a demo account with at least one vehicle that sends live data.
- [ ] Publish a privacy policy page. _Draft in `docs/privacy-policy.html`: fill in the highlighted placeholders, then upload it to `https://trackmaroc.com/privacy`._

### Phase 1: Code changes (can be done on Linux) — done 2026-12-11
- [x] Add `@capacitor/ios` and generate the `ios/` project.
- [x] Replace the push plugin with `@capacitor-firebase/messaging` and adapt `src/services/pushNotificationService.ts`. Android behaviour stays the same. The `AppDelegate.swift` forwarding methods the plugin needs are in place.
- [ ] Add the iOS sound settings in `convex/push.ts` and deploy them. _The code change is done; it still has to be deployed with `npx convex deploy`._
- [x] Delete the placeholder compliance code. Add a privacy policy link and a "delete account" link to the side menu. _The link points to `https://trackmaroc.com/privacy` unless `VITE_PRIVACY_POLICY_URL` is set; that page still has to exist (Phase 0). "Supprimer mon compte" sends a prefilled WhatsApp request to support._
- [x] Set up `Info.plist` (network exception, push, background modes) and `PrivacyInfo.xcprivacy`. _Also added `App.entitlements` (push) and `ITSAppUsesNonExemptEncryption = NO`._
- [x] Make the version shown on screen match the build version, and generate the iOS icons and splash screens. _`package.json` `version` (now `1.0.0`) is the single source. Android: `build.sh` and the Gradle fallback read it. iOS: `npm run ios:sync` writes it to Xcode. The login screen shows the installed build's version. The iOS icon is the same "G" icon Android shows (`assets/icon-foreground.png`)._
- [ ] Optional: switch the map tiles to a licensed provider.

#### Notes for the first Mac build
- `GoogleService-Info.plist` is already referenced in the Xcode project but the file does not exist yet: download it in Phase 2 and save it as `ios/App/App/GoogleService-Info.plist`. Until then the Xcode build fails with "file not found". That is deliberate: without it the Firebase plugin would crash the app at launch.
- CocoaPods could not run on Linux. On the Mac run `npm ci`, then `npm run ios:sync` (it runs `pod install`), then open `ios/App/App.xcworkspace` (not the `.xcodeproj`).
- `npm run ios:sync` sets the build number to the git commit count. Pass `node scripts/sync-ios-version.mjs --build <n>` to choose it; each TestFlight upload needs a higher number.

### Phase 2: Firebase and Apple setup
- [ ] Register an iOS app in Firebase with bundle ID `com.track.maroc.mobile` and download `GoogleService-Info.plist`.
- [ ] Create an Apple push key (.p8) and upload it to Firebase (Project settings → Cloud Messaging).
- [ ] In Xcode, set the signing team and enable the Push Notifications and Background Modes capabilities.

### Phase 3: Build and test (on a Mac)
- [ ] Run `npx cap sync ios` and build to a real iPhone.
- [ ] Verify: login over HTTPS, a Firebase token appearing in the Convex `deviceTokens` table, a webhook alarm arriving with sound, logout removing the token, and the `sms:` and WhatsApp links.
- [ ] Release the same push change on Android (next version code), so both apps use the same plugin.

### Phase 4: Submit
- [ ] Fill in the App Store Connect privacy answers and the age rating, and take screenshots of the map and vehicle list (not the login screen).
- [ ] Write the review notes: the demo login and server, a note that accounts are created by dealers, and why the network exception is needed.
- [ ] Use TestFlight internal testing first, then submit for review.

## Open questions
- Is there a Mac available, or should builds use a cloud service?
- Which Apple Developer account type will be used: Organization or Individual?
