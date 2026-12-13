import type { CapacitorConfig } from '@capacitor/cli';

const appUrl = process.env.SPEAKEASY_APP_URL;

const config: CapacitorConfig = {
  appId: 'com.variol12.speakeasy',
  appName: 'SpeakEasy',
  webDir: 'www',
  server: appUrl
    ? {
        url: appUrl,
        cleartext: false,
        allowNavigation: ['speakeasy.smg81506.workers.dev']
      }
    : undefined,
  plugins: {
    SplashScreen: {
      launchShowDuration: 1800,
      backgroundColor: '#080B14',
      showSpinner: false,
      launchAutoHide: true
    }
  }
};

export default config;
