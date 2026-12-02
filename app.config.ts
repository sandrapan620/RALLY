import type { ExpoConfig } from 'expo/config';

/**
 * Expo app config. Read at build time and by `expo start`.
 * Never put secrets here (it is bundled into the app). Supabase URL and the
 * publishable key come from EXPO_PUBLIC_* env vars, read in lib/supabase.ts.
 * web app enabled - comment to trigger deploy preview on Vercel. See https://docs.expo.dev/guides/deploying-to-vercel/
 * Sandra is making an edit to redeploy on Vercel (12/1)
 */
const config: ExpoConfig = {
  name: 'RALLY',
  slug: 'rally',
  owner: 'eng-170-rally',
  version: '1.0.0',
  scheme: 'rally',
  platforms: ['ios', 'android', 'web'],
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  ios: {
    bundleIdentifier: 'com.eng170rally.rally',
    supportsTablet: false,
  },
  android: {
    package: 'com.eng170rally.rally',
    adaptiveIcon: {
      backgroundColor: '#FFF8F3',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    bundler: 'metro',
    output: "single",
    favicon: './assets/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-status-bar',
    'expo-font',
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 200,
        resizeMode: 'contain',
        backgroundColor: '#FFF8F3',
      },
    ],
    // Incident photos only (AGENTS.md). No video, so no microphone.
    [
      'expo-image-picker',
      {
        photosPermission: 'RALLY uses your photos only when you attach one to an incident report.',
        cameraPermission: 'RALLY uses your camera only when you take a photo for an incident report.',
        microphonePermission: false,
      },
    ],
    // Location is read once, when an incident is sent. Never in the background.
    [
      'expo-location',
      {
        locationWhenInUsePermission: 'RALLY attaches your location to an incident report when you send it.',
        locationAlwaysAndWhenInUsePermission: false,
        locationAlwaysPermission: false,
        motionUsagePermission: false,
        isAndroidBackgroundLocationEnabled: false,
        isAndroidForegroundServiceEnabled: false,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    // Links this app to the EAS project @eng-170-rally/rally. Not a secret.
    eas: {
      projectId: 'f2ed8b3b-0266-4ce0-bec7-fe6ad301179f',
    },
  },
};

export default config;
