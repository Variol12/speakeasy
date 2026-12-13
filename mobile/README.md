# SpeakEasy mobile workspace

This folder is intentionally separate from the Cloudflare Worker project. It keeps native mobile build files away from the existing website and backend.

## Current prototype

- App name: SpeakEasy
- App ID / bundle ID: `com.variol12.speakeasy`
- Native wrapper: Capacitor 9
- Existing learning platform: `https://speakeasy.smg81506.workers.dev/`
- Targets: Android and iOS

The prototype loads the existing Cloudflare-hosted learning platform inside a Capacitor shell. This preserves existing student accounts, progress, and backend rather than creating a second database. It is an initial web-powered native shell, not yet a finished store release.

## Android build

The `SpeakEasy Android build` GitHub Actions workflow runs on pushes to `ios-app-prep` that change `mobile/**` or the Android workflow file.

It produces two validation artifacts:
- `speakeasy-android-debug`: installable debug APK for Android device testing.
- `speakeasy-android-aab-unsigned`: unsigned release App Bundle to verify the release build compiles.

The unsigned AAB is **not accepted by Google Play**. A Play release still needs a protected upload keystore/signing configuration, a signed AAB, physical-device testing, privacy disclosures, a store listing, and Google Play developer registration.

## iOS build

The `SpeakEasy iOS shell build` workflow compiles an unsigned iOS Simulator build. It verifies that the native project compiles; it does not create an installable App Store IPA or submit anything to Apple.

## iOS build commands

Capacitor 9 requires Node.js 24+ and current Xcode tooling. From this folder on a Mac:

```bash
npm install
SPEAKEASY_APP_URL=https://speakeasy.smg81506.workers.dev npx cap add ios
SPEAKEASY_APP_URL=https://speakeasy.smg81506.workers.dev npx cap sync ios
npx cap open ios
```

## Release requirements

- App icon and launch artwork in platform-required sizes
- Native feature integration and physical-device testing
- Privacy policy, support URL, app description, screenshots, age rating, and privacy disclosures
- Store signing credentials and developer account registration
- Store review compliance and sufficient app-specific functionality
