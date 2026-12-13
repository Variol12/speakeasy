# SpeakEasy iOS workspace

This folder is intentionally separate from the Cloudflare Worker project. It keeps iOS build files away from the existing website and backend.

## Current prototype

- App name: SpeakEasy
- Bundle identifier: `com.variol12.speakeasy`
- Native wrapper: Capacitor 9
- Existing learning platform: `https://speakeasy.smg81506.workers.dev/`
- Native build target: iOS

The first prototype loads the existing Cloudflare-hosted application inside the Capacitor iOS shell. This preserves the current same-origin account, cookie, and API behavior while we validate the native project. It is **not yet the final App Store release configuration**: before submission, we must complete native integrations, review offline/error behavior, verify Apple's minimum-functionality requirements, and decide whether to package the frontend locally.

## Build from a Mac

Capacitor 9 requires Node.js 24+ and current Xcode tooling. The repository workflow uses GitHub's hosted macOS runner, so a local Mac is not required for the initial compile.

From this folder:

```bash
npm install
SPEAKEASY_APP_URL=https://speakeasy.smg81506.workers.dev npx cap add ios
SPEAKEASY_APP_URL=https://speakeasy.smg81506.workers.dev npx cap sync ios
npx cap open ios
```

## GitHub Actions

The `SpeakEasy iOS shell build` workflow compiles an unsigned iOS Simulator build. It verifies that the native project compiles; it does not create an installable App Store IPA or submit anything to Apple.

## Release requirements still outstanding

- App Store icon and launch-screen artwork in Apple's required sizes
- Native feature integration and device testing
- Privacy policy, support URL, app description, screenshots, age rating, and privacy disclosures
- Apple Developer Program membership and signing credentials for TestFlight/App Store distribution
- App Review compliance, including sufficient app-specific functionality
