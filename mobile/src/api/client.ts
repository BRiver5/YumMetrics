import axios from 'axios';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

import { getOrCreateDeviceId } from './deviceId';

const API_PORT = 8000;

// When running via `expo start` (dev client / Expo Go), Constants exposes the
// Metro dev server's own host (e.g. "192.168.1.23:8081") — that's always the
// dev machine's real, reachable LAN address, which is exactly what a physical
// device needs to reach the backend too. 10.0.2.2 only works for the Android
// *emulator* and is unreachable from a real phone, which otherwise fails
// every request silently.
function resolveDevHost(): string | null {
  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as unknown as { manifest2?: { extra?: { expoClient?: { hostUri?: string } } } }).manifest2?.extra
      ?.expoClient?.hostUri;
  if (!hostUri) return null;
  const host = hostUri.split(':')[0];
  return host || null;
}

function resolveDefaultBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_API_BASE_URL) return process.env.EXPO_PUBLIC_API_BASE_URL;

  if (__DEV__) {
    const devHost = resolveDevHost();
    if (devHost) return `http://${devHost}:${API_PORT}`;
  }

  // Fallbacks: Android emulator alias, or same-machine default.
  return Platform.OS === 'android' ? `http://10.0.2.2:${API_PORT}` : `http://localhost:${API_PORT}`;
}

export const apiBaseUrl = resolveDefaultBaseUrl();

export const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 10000,
});

let deviceIdReady: Promise<string> | null = null;

export function initApiClient(): Promise<string> {
  if (!deviceIdReady) {
    deviceIdReady = getOrCreateDeviceId().then((id) => {
      api.defaults.headers.common['X-Device-Id'] = id;
      return id;
    });
  }
  return deviceIdReady;
}
