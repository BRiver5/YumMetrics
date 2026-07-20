import * as SecureStore from 'expo-secure-store';

const DEVICE_ID_KEY = 'yummetrics-device-id';

function generateUuid(): string {
  // RFC 4122 v4 UUID without relying on native crypto.randomUUID (not
  // guaranteed available in the Hermes runtime).
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

let cachedDeviceId: string | null = null;

export async function getOrCreateDeviceId(): Promise<string> {
  if (cachedDeviceId) return cachedDeviceId;

  let id = await SecureStore.getItemAsync(DEVICE_ID_KEY);
  if (!id) {
    id = generateUuid();
    await SecureStore.setItemAsync(DEVICE_ID_KEY, id);
  }
  cachedDeviceId = id;
  return id;
}
