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
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert', 'banner', 'list']
    },
    SplashScreen: {
      launchShowDuration: 2200,
      launchFadeOutDuration: 350,
      backgroundColor: '#F6F7FC',
      showSpinner: false,
      launchAutoHide: true,
      androidScaleType: 'CENTER_INSIDE',
      androidSplashResourceName: 'splash'
    }
  }
};

export default config;
