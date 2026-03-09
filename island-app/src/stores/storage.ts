import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  habits: '@island_habits/habits',
  credits: '@island_habits/credits',
  character: '@island_habits/character',
  island: '@island_habits/island',
  ships: '@island_habits/ships',
  stats: '@island_habits/stats',
  inventory: '@island_habits/inventory',
} as const;

export type StorageKey = keyof typeof KEYS;

export async function loadData<T>(key: StorageKey): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS[key]);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error(`Failed to load ${key}:`, e);
    return null;
  }
}

export async function saveData<T>(key: StorageKey, data: T): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS[key], JSON.stringify(data));
  } catch (e) {
    console.error(`Failed to save ${key}:`, e);
  }
}

export async function clearAllData(): Promise<void> {
  try {
    await AsyncStorage.multiRemove(Object.values(KEYS));
  } catch (e) {
    console.error('Failed to clear data:', e);
  }
}
