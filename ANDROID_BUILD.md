# SWIFTLY Android Build & Release Guide

SWIFTLY uses **Capacitor 6** (`com.swiftly.delivery`) to wrap the React + Vite application for Android while keeping the web app intact.

---

## 1. Automated Debug APK via GitHub Actions

Every push to `main`/`master` (or manual run from the **Actions** tab) executes `.github/workflows/android-build.yml` on Ubuntu:

1. Installs Node.js 22 and npm dependencies.
2. Runs `npm run build` (injecting `VITE_GOOGLE_MAPS_API_KEY` from GitHub Repository Secrets if configured).
3. Runs `npx cap sync android` to copy `dist/` and sync native plugins.
4. Sets up Java JDK 17 and Android SDK 34.
5. Runs `./gradlew assembleDebug` in `android/` and uploads `swiftly-android-debug-apk` (`app-debug.apk`) as a workflow artifact.

### Optional: Configure Google Maps API Key for APK Builds
1. In your GitHub repository, open **Settings → Secrets and variables → Actions**.
2. Add a repository secret named `VITE_GOOGLE_MAPS_API_KEY` with your Google Maps JavaScript API key.
   - In Google Cloud Console, restrict the key appropriately for your Maps JS API (`Routes`, `Places`, `Maps JavaScript API`). Note that Capacitor serves the bundle from `https://localhost`.
3. Without the secret, SWIFTLY builds cleanly and falls back to the built-in interactive schematic route map.

---

## 2. Building a Signed Release APK or Android App Bundle (AAB)

### Step A: Generate an Upload Keystore (run once, keep private!)
```bash
keytool -genkey -v \
  -keystore swiftly-release.jks \
  -alias swiftly-key \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```
Place `swiftly-release.jks` inside `android/app/` (it is gitignored).

### Step B: Create `android/keystore.properties` (never commit this file)
```properties
storeFile=swiftly-release.jks
storePassword=YOUR_STORE_PASSWORD
keyAlias=swiftly-key
keyPassword=YOUR_KEY_PASSWORD
```

### Step C: Build the Signed Release APK or AAB
```bash
# 1. Build production web assets and sync Capacitor
VITE_GOOGLE_MAPS_API_KEY="YOUR_KEY" npm run build
npx cap sync android

# 2a. Signed Release APK (direct device installation)
cd android && ./gradlew assembleRelease

# 2b. Signed Android App Bundle / AAB (for Google Play Store)
cd android && ./gradlew bundleRelease
```

Outputs:
- **Signed Release APK**: `android/app/build/outputs/apk/release/app-release.apk`
- **Signed Play Store AAB**: `android/app/build/outputs/bundle/release/app-release.aab`
