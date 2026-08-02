import { LocalNotifications, ScheduleOptions, LocalNotificationSchema } from '@capacitor/local-notifications';
import { isNativePlatform } from './index';

/**
 * Request local notification permissions
 */
export const requestNotificationPermission = async () => {
  try {
    const permission = await LocalNotifications.requestPermissions();
    return permission.display === 'granted';
  } catch (error) {
    console.error('Notification permission error:', error);
    return false;
  }
};

/**
 * Schedule a local notification
 */
export const scheduleNotification = async (options: {
  id: number;
  title: string;
  body: string;
  scheduleAt?: Date;
  extra?: Record<string, any>;
}) => {
  try {
    const notificationOptions: ScheduleOptions = {
      notifications: [
        {
          id: options.id,
          title: options.title,
          body: options.body,
          schedule: options.scheduleAt ? { at: options.scheduleAt } : undefined,
          extra: options.extra,
          smallIcon: 'ic_stat_icon_config_sample',
          iconColor: '#00C853',
        },
      ],
    };

    await LocalNotifications.schedule(notificationOptions);
    return true;
  } catch (error) {
    console.error('Schedule notification error:', error);
    return false;
  }
};

/**
 * Schedule a water reminder notification
 */
export const scheduleWaterReminder = async (potName: string, delayMinutes: number = 30) => {
  const scheduleAt = new Date(Date.now() + delayMinutes * 60 * 1000);

  return scheduleNotification({
    id: Math.floor(Math.random() * 100000),
    title: 'Water Reminder',
    body: `Time to check water levels for ${potName}`,
    scheduleAt,
    extra: { type: 'water_reminder', potName },
  });
};

/**
 * Schedule a harvest reminder
 */
export const scheduleHarvestReminder = async (potName: string, scheduledDate: Date) => {
  return scheduleNotification({
    id: Math.floor(Math.random() * 100000),
    title: 'Harvest Ready!',
    body: `${potName} is ready for harvest`,
    scheduleAt: scheduledDate,
    extra: { type: 'harvest_reminder', potName },
  });
};

/**
 * Send immediate alert notification
 */
export const sendAlertNotification = async (title: string, body: string, extra?: Record<string, any>) => {
  return scheduleNotification({
    id: Math.floor(Math.random() * 100000),
    title,
    body,
    extra,
  });
};

/**
 * Cancel all pending notifications
 */
export const cancelAllNotifications = async () => {
  try {
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length > 0) {
      await LocalNotifications.cancel({
        notifications: pending.notifications.map(n => ({ id: n.id })),
      });
    }
    return true;
  } catch (error) {
    console.error('Cancel notifications error:', error);
    return false;
  }
};

/**
 * Get all pending notifications
 */
export const getPendingNotifications = async () => {
  try {
    const result = await LocalNotifications.getPending();
    return result.notifications;
  } catch (error) {
    console.error('Get pending notifications error:', error);
    return [];
  }
};
