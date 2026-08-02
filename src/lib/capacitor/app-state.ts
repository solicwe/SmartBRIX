import { App, AppState, URLOpenListenerEvent } from '@capacitor/app';
import { isNativePlatform } from './index';

/**
 * Add app state change listener (foreground/background)
 */
export const addAppStateListener = (callback: (state: AppState) => void) => {
  return App.addListener('appStateChange', callback);
};

/**
 * Add back button listener (Android)
 */
export const addBackButtonListener = (callback: () => void) => {
  return App.addListener('backButton', callback);
};

/**
 * Add deep link / URL open listener
 */
export const addUrlOpenListener = (callback: (event: URLOpenListenerEvent) => void) => {
  return App.addListener('appUrlOpen', callback);
};

/**
 * Exit the app (Android only)
 */
export const exitApp = async () => {
  if (!isNativePlatform()) return;

  try {
    await App.exitApp();
  } catch (error) {
    console.error('Exit app error:', error);
  }
};

/**
 * Get app launch URL (for deep linking)
 */
export const getLaunchUrl = async (): Promise<string | null> => {
  try {
    const result = await App.getLaunchUrl();
    return result?.url ?? null;
  } catch (error) {
    console.error('Get launch URL error:', error);
    return null;
  }
};

/**
 * Get app info
 */
export const getAppInfo = async () => {
  try {
    const info = await App.getInfo();
    return info;
  } catch (error) {
    console.error('Get app info error:', error);
    return null;
  }
};

/**
 * Get app state
 */
export const getAppState = async () => {
  try {
    const state = await App.getState();
    return state;
  } catch (error) {
    console.error('Get app state error:', error);
    return null;
  }
};

/**
 * Minimize app (Android only)
 */
export const minimizeApp = async () => {
  if (!isNativePlatform()) return;

  try {
    await App.minimizeApp();
  } catch (error) {
    console.error('Minimize app error:', error);
  }
};
