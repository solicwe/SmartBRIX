import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { toast } from 'sonner';

export interface DeviceNotification {
  id: string;
  type: 'device_offline' | 'low_battery' | 'critical_battery' | 'device_online' | 'alert' | 'success' | 'info';
  title: string;
  message: string;
  deviceId?: string;
  deviceName?: string;
  time: Date;
  read: boolean;
}

export interface NotificationPreferences {
  deviceOffline: boolean;
  lowBattery: boolean;
  criticalBattery: boolean;
  deviceOnline: boolean;
  harvestReady: boolean;
  dailyReport: boolean;
  autoAdjustment: boolean;
  pushEnabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

const defaultPreferences: NotificationPreferences = {
  deviceOffline: true,
  lowBattery: true,
  criticalBattery: true,
  deviceOnline: true,
  harvestReady: true,
  dailyReport: true,
  autoAdjustment: true,
  pushEnabled: true,
  soundEnabled: true,
  vibrationEnabled: true,
};

interface NotificationContextType {
  notifications: DeviceNotification[];
  unreadCount: number;
  preferences: NotificationPreferences;
  updatePreference: (key: keyof NotificationPreferences, value: boolean) => void;
  addNotification: (notification: Omit<DeviceNotification, 'id' | 'time' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotification: (id: string) => void;
  clearAll: () => void;
  requestPushPermission: () => Promise<boolean>;
  pushPermission: NotificationPermission | 'unsupported';
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Check if browser supports notifications
const isPushSupported = () => {
  return 'Notification' in window;
};

// Load preferences from localStorage
const loadPreferences = (): NotificationPreferences => {
  try {
    const saved = localStorage.getItem('notification_preferences');
    if (saved) {
      return { ...defaultPreferences, ...JSON.parse(saved) };
    }
  } catch (e) {
    console.error('Failed to load notification preferences:', e);
  }
  return defaultPreferences;
};

// Save preferences to localStorage
const savePreferences = (prefs: NotificationPreferences) => {
  try {
    localStorage.setItem('notification_preferences', JSON.stringify(prefs));
  } catch (e) {
    console.error('Failed to save notification preferences:', e);
  }
};

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [notifications, setNotifications] = useState<DeviceNotification[]>([
    // Initial mock notifications
    {
      id: '1',
      type: 'device_offline',
      title: 'อุปกรณ์ออฟไลน์',
      message: 'Light Sensor C ไม่ตอบสนองมากกว่า 2 วัน',
      deviceId: '5',
      deviceName: 'Light Sensor C',
      time: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
      read: false
    },
    {
      id: '2',
      type: 'critical_battery',
      title: 'แบตเตอรี่วิกฤต',
      message: 'Light Sensor C แบตเตอรี่เหลือ 12%',
      deviceId: '5',
      deviceName: 'Light Sensor C',
      time: new Date(Date.now() - 1000 * 60 * 60 * 3), // 3 hours ago
      read: false
    },
    {
      id: '3',
      type: 'low_battery',
      title: 'แบตเตอรี่ต่ำ',
      message: 'Temp/Humidity #01 แบตเตอรี่เหลือ 25%',
      deviceId: '6',
      deviceName: 'Temp/Humidity #01',
      time: new Date(Date.now() - 1000 * 60 * 60 * 5), // 5 hours ago
      read: true
    },
    {
      id: '4',
      type: 'success',
      title: 'พร้อมเก็บเกี่ยว!',
      message: 'Strawberry #03 ถึงระดับ Brix ที่เหมาะสมแล้ว',
      time: new Date(Date.now() - 1000 * 60 * 60 * 6), // 6 hours ago
      read: true
    },
    {
      id: '5',
      type: 'info',
      title: 'รายงานประจำวันพร้อมแล้ว',
      message: 'สรุปผลการทำงานของสวนพร้อมให้ดูแล้ว',
      time: new Date(Date.now() - 1000 * 60 * 60 * 8), // 8 hours ago
      read: true
    },
  ]);

  const [preferences, setPreferences] = useState<NotificationPreferences>(loadPreferences);

  const [pushPermission, setPushPermission] = useState<NotificationPermission | 'unsupported'>(
    isPushSupported() ? Notification.permission : 'unsupported'
  );

  const unreadCount = notifications.filter(n => !n.read).length;

  // Update a single preference
  const updatePreference = useCallback((key: keyof NotificationPreferences, value: boolean) => {
    setPreferences(prev => {
      const updated = { ...prev, [key]: value };
      savePreferences(updated);
      return updated;
    });
  }, []);

  // Check if notification type should be shown based on preferences
  const shouldShowNotification = useCallback((type: DeviceNotification['type']): boolean => {
    switch (type) {
      case 'device_offline':
        return preferences.deviceOffline;
      case 'low_battery':
        return preferences.lowBattery;
      case 'critical_battery':
        return preferences.criticalBattery;
      case 'device_online':
        return preferences.deviceOnline;
      case 'success':
        return preferences.harvestReady;
      case 'info':
        return preferences.dailyReport || preferences.autoAdjustment;
      case 'alert':
        return true; // Always show alerts
      default:
        return true;
    }
  }, [preferences]);

  // Send browser push notification
  const sendPushNotification = useCallback((title: string, body: string, icon?: string) => {
    if (pushPermission === 'granted' && preferences.pushEnabled) {
      try {
        new Notification(title, {
          body,
          icon: icon || '/favicon.ico',
          badge: '/favicon.ico',
          tag: 'device-alert',
        });
      } catch (error) {
        console.error('Push notification failed:', error);
      }
    }
  }, [pushPermission, preferences.pushEnabled]);

  const addNotification = useCallback((notification: Omit<DeviceNotification, 'id' | 'time' | 'read'>) => {
    // Check if this notification type is enabled
    if (!shouldShowNotification(notification.type)) {
      return;
    }

    const newNotification: DeviceNotification = {
      ...notification,
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      time: new Date(),
      read: false,
    };

    setNotifications(prev => [newNotification, ...prev]);

    // Show toast for immediate feedback
    const toastType = notification.type === 'device_offline' || notification.type === 'critical_battery'
      ? 'error'
      : notification.type === 'low_battery'
        ? 'warning'
        : notification.type === 'success'
          ? 'success'
          : 'info';

    if (toastType === 'error') {
      toast.error(notification.title, { description: notification.message });
    } else if (toastType === 'warning') {
      toast.warning(notification.title, { description: notification.message });
    } else if (toastType === 'success') {
      toast.success(notification.title, { description: notification.message });
    } else {
      toast.info(notification.title, { description: notification.message });
    }

    // Send browser push notification for critical alerts
    if (notification.type === 'device_offline' || notification.type === 'critical_battery' || notification.type === 'low_battery') {
      sendPushNotification(notification.title, notification.message);
    }
  }, [sendPushNotification, shouldShowNotification]);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const clearNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const requestPushPermission = useCallback(async (): Promise<boolean> => {
    if (!isPushSupported()) {
      toast.error('เบราว์เซอร์ไม่รองรับ', {
        description: 'เบราว์เซอร์นี้ไม่รองรับการแจ้งเตือนแบบ Push',
      });
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      setPushPermission(permission);

      if (permission === 'granted') {
        toast.success('เปิดการแจ้งเตือนสำเร็จ!', {
          description: 'คุณจะได้รับการแจ้งเตือนเมื่ออุปกรณ์มีปัญหา',
        });

        // Send a test notification
        sendPushNotification('การแจ้งเตือนพร้อมใช้งาน', 'คุณจะได้รับแจ้งเตือนเมื่ออุปกรณ์ออฟไลน์หรือแบตเตอรี่ต่ำ');
        return true;
      } else {
        toast.error('ไม่ได้รับอนุญาต', {
          description: 'กรุณาอนุญาตการแจ้งเตือนในการตั้งค่าเบราว์เซอร์',
        });
        return false;
      }
    } catch (error) {
      console.error('Permission request failed:', error);
      return false;
    }
  }, [sendPushNotification]);

  // Simulate device monitoring (in real app, this would be WebSocket or polling)
  useEffect(() => {
    // Demo: simulate a low battery alert after 30 seconds
    const demoTimeout = setTimeout(() => {
      // Only add if there are less than 8 notifications
      if (notifications.length < 8) {
        addNotification({
          type: 'low_battery',
          title: 'แบตเตอรี่ต่ำ',
          message: 'Moisture Sensor A แบตเตอรี่เหลือ 18%',
          deviceId: '2',
          deviceName: 'Moisture Sensor A',
        });
      }
    }, 30000);

    return () => clearTimeout(demoTimeout);
  }, []); // Only run once on mount

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      preferences,
      updatePreference,
      addNotification,
      markAsRead,
      markAllAsRead,
      clearNotification,
      clearAll,
      requestPushPermission,
      pushPermission,
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
