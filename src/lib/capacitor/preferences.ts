import { Preferences } from '@capacitor/preferences';

/**
 * Store a value in preferences
 */
export const setPreference = async (key: string, value: string): Promise<boolean> => {
  try {
    await Preferences.set({ key, value });
    return true;
  } catch (error) {
    console.error('Set preference error:', error);
    return false;
  }
};

/**
 * Get a value from preferences
 */
export const getPreference = async (key: string): Promise<string | null> => {
  try {
    const result = await Preferences.get({ key });
    return result.value;
  } catch (error) {
    console.error('Get preference error:', error);
    return null;
  }
};

/**
 * Remove a value from preferences
 */
export const removePreference = async (key: string): Promise<boolean> => {
  try {
    await Preferences.remove({ key });
    return true;
  } catch (error) {
    console.error('Remove preference error:', error);
    return false;
  }
};

/**
 * Clear all preferences
 */
export const clearPreferences = async (): Promise<boolean> => {
  try {
    await Preferences.clear();
    return true;
  } catch (error) {
    console.error('Clear preferences error:', error);
    return false;
  }
};

/**
 * Get all keys in preferences
 */
export const getPreferenceKeys = async (): Promise<string[]> => {
  try {
    const result = await Preferences.keys();
    return result.keys;
  } catch (error) {
    console.error('Get keys error:', error);
    return [];
  }
};

/**
 * Store an object in preferences (JSON serialized)
 */
export const setPreferenceObject = async <T>(key: string, value: T): Promise<boolean> => {
  try {
    const jsonValue = JSON.stringify(value);
    await Preferences.set({ key, value: jsonValue });
    return true;
  } catch (error) {
    console.error('Set preference object error:', error);
    return false;
  }
};

/**
 * Get an object from preferences (JSON parsed)
 */
export const getPreferenceObject = async <T>(key: string): Promise<T | null> => {
  try {
    const result = await Preferences.get({ key });
    if (result.value) {
      return JSON.parse(result.value) as T;
    }
    return null;
  } catch (error) {
    console.error('Get preference object error:', error);
    return null;
  }
};
