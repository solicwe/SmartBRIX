import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { isNativePlatform } from './index';

/**
 * Light haptic feedback - for UI interactions
 */
export const hapticLight = async () => {
  if (!isNativePlatform()) return;

  try {
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch (error) {
    console.error('Haptic error:', error);
  }
};

/**
 * Medium haptic feedback - for selections
 */
export const hapticMedium = async () => {
  if (!isNativePlatform()) return;

  try {
    await Haptics.impact({ style: ImpactStyle.Medium });
  } catch (error) {
    console.error('Haptic error:', error);
  }
};

/**
 * Heavy haptic feedback - for confirmations
 */
export const hapticHeavy = async () => {
  if (!isNativePlatform()) return;

  try {
    await Haptics.impact({ style: ImpactStyle.Heavy });
  } catch (error) {
    console.error('Haptic error:', error);
  }
};

/**
 * Success notification haptic
 */
export const hapticSuccess = async () => {
  if (!isNativePlatform()) return;

  try {
    await Haptics.notification({ type: NotificationType.Success });
  } catch (error) {
    console.error('Haptic error:', error);
  }
};

/**
 * Warning notification haptic
 */
export const hapticWarning = async () => {
  if (!isNativePlatform()) return;

  try {
    await Haptics.notification({ type: NotificationType.Warning });
  } catch (error) {
    console.error('Haptic error:', error);
  }
};

/**
 * Error notification haptic
 */
export const hapticError = async () => {
  if (!isNativePlatform()) return;

  try {
    await Haptics.notification({ type: NotificationType.Error });
  } catch (error) {
    console.error('Haptic error:', error);
  }
};

/**
 * Selection changed haptic
 */
export const hapticSelection = async () => {
  if (!isNativePlatform()) return;

  try {
    await Haptics.selectionStart();
    await Haptics.selectionChanged();
    await Haptics.selectionEnd();
  } catch (error) {
    console.error('Haptic error:', error);
  }
};

/**
 * Vibrate for specified duration (Android only)
 */
export const vibrate = async (duration: number = 300) => {
  if (!isNativePlatform()) return;

  try {
    await Haptics.vibrate({ duration });
  } catch (error) {
    console.error('Vibrate error:', error);
  }
};
