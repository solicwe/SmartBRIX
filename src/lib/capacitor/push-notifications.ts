import { PushNotifications, Token, PushNotificationSchema, ActionPerformed } from '@capacitor/push-notifications';
import { isNativePlatform } from './index';

export interface PushNotificationCallbacks {
  onRegistration?: (token: string) => void;
  onRegistrationError?: (error: any) => void;
  onNotificationReceived?: (notification: PushNotificationSchema) => void;
  onNotificationAction?: (action: ActionPerformed) => void;
}

/**
 * Initialize push notifications
 */
export const initPushNotifications = async (callbacks?: PushNotificationCallbacks) => {
  if (!isNativePlatform()) {
    console.log('Push notifications are only available on native platforms');
    return false;
  }

  try {
    // Request permission
    const permStatus = await PushNotifications.requestPermissions();

    if (permStatus.receive === 'granted') {
      // Register with Apple / Google to get push token
      await PushNotifications.register();
    } else {
      console.log('Push notification permission denied');
      return false;
    }

    // Setup listeners
    PushNotifications.addListener('registration', (token: Token) => {
      console.log('Push registration success, token:', token.value);
      callbacks?.onRegistration?.(token.value);
    });

    PushNotifications.addListener('registrationError', (error: any) => {
      console.error('Push registration error:', error);
      callbacks?.onRegistrationError?.(error);
    });

    PushNotifications.addListener('pushNotificationReceived', (notification: PushNotificationSchema) => {
      console.log('Push notification received:', notification);
      callbacks?.onNotificationReceived?.(notification);
    });

    PushNotifications.addListener('pushNotificationActionPerformed', (action: ActionPerformed) => {
      console.log('Push notification action:', action);
      callbacks?.onNotificationAction?.(action);
    });

    return true;
  } catch (error) {
    console.error('Push notification init error:', error);
    return false;
  }
};

/**
 * Get delivered notifications
 */
export const getDeliveredNotifications = async () => {
  if (!isNativePlatform()) return [];

  try {
    const result = await PushNotifications.getDeliveredNotifications();
    return result.notifications;
  } catch (error) {
    console.error('Error getting delivered notifications:', error);
    return [];
  }
};

/**
 * Remove all delivered notifications
 */
export const removeAllDeliveredNotifications = async () => {
  if (!isNativePlatform()) return;

  try {
    await PushNotifications.removeAllDeliveredNotifications();
  } catch (error) {
    console.error('Error removing notifications:', error);
  }
};
