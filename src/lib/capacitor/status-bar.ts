import { StatusBar, Style } from '@capacitor/status-bar';
import { isNativePlatform } from './index';

/**
 * Set status bar to light style (dark icons)
 */
export const setStatusBarLight = async () => {
  if (!isNativePlatform()) return;

  try {
    await StatusBar.setStyle({ style: Style.Light });
  } catch (error) {
    console.error('Status bar error:', error);
  }
};

/**
 * Set status bar to dark style (light icons)
 */
export const setStatusBarDark = async () => {
  if (!isNativePlatform()) return;

  try {
    await StatusBar.setStyle({ style: Style.Dark });
  } catch (error) {
    console.error('Status bar error:', error);
  }
};

/**
 * Set status bar background color
 */
export const setStatusBarColor = async (color: string) => {
  if (!isNativePlatform()) return;

  try {
    await StatusBar.setBackgroundColor({ color });
  } catch (error) {
    console.error('Status bar color error:', error);
  }
};

/**
 * Show status bar
 */
export const showStatusBar = async () => {
  if (!isNativePlatform()) return;

  try {
    await StatusBar.show();
  } catch (error) {
    console.error('Show status bar error:', error);
  }
};

/**
 * Hide status bar
 */
export const hideStatusBar = async () => {
  if (!isNativePlatform()) return;

  try {
    await StatusBar.hide();
  } catch (error) {
    console.error('Hide status bar error:', error);
  }
};

/**
 * Set status bar overlay (Android)
 */
export const setOverlaysWebView = async (overlay: boolean) => {
  if (!isNativePlatform()) return;

  try {
    await StatusBar.setOverlaysWebView({ overlay });
  } catch (error) {
    console.error('Status bar overlay error:', error);
  }
};

/**
 * Get status bar info
 */
export const getStatusBarInfo = async () => {
  if (!isNativePlatform()) return null;

  try {
    const info = await StatusBar.getInfo();
    return info;
  } catch (error) {
    console.error('Status bar info error:', error);
    return null;
  }
};
