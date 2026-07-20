import { Alert } from 'react-native';
import axios from 'axios';

import { apiBaseUrl } from './client';

function describeError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return `Couldn't reach the server at ${apiBaseUrl}. Make sure the backend is running and your phone is on the same network.`;
    }
    const detail = (error.response.data as { detail?: unknown } | undefined)?.detail;
    if (typeof detail === 'string') return detail;
    return `Server error (${error.response.status}).`;
  }
  return 'Something went wrong.';
}

let lastAlertAt = 0;

// Surfaces every failed query/mutation as a visible alert instead of failing
// silently — a wrong API URL or an offline backend otherwise looks identical
// to "nothing happened" from the UI's perspective.
export function reportApiError(error: unknown): void {
  const now = Date.now();
  if (now - lastAlertAt < 1500) return; // avoid a stack of alerts when several requests fail at once
  lastAlertAt = now;
  Alert.alert('Connection problem', describeError(error));
}
