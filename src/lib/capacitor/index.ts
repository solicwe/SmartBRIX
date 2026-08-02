// Capacitor Plugin Utilities
// These utilities provide easy-to-use wrappers for native device features

import { Capacitor } from '@capacitor/core';

/**
 * Check if the app is running on a native platform (iOS/Android)
 */
export const isNativePlatform = () => Capacitor.isNativePlatform();

/**
 * Get the current platform
 */
export const getPlatform = () => Capacitor.getPlatform();

/**
 * Check if a specific plugin is available
 */
export const isPluginAvailable = (pluginName: string) =>
  Capacitor.isPluginAvailable(pluginName);
