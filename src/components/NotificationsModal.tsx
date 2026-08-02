import { useState } from 'react';
import { X, Bell, AlertTriangle, Sparkles, Check, Trash2, Battery, WifiOff, BellRing, BellOff, Wifi, Settings } from 'lucide-react';
import { useNotifications, DeviceNotification } from '@/hooks/useNotifications';
import { formatDistanceToNow } from 'date-fns';
import { th } from 'date-fns/locale';
import NotificationSettingsModal from '@/components/NotificationSettingsModal';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NotificationsModal = ({ isOpen, onClose }: NotificationsModalProps) => {
  const [showSettings, setShowSettings] = useState(false);
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearNotification,
    clearAll,
    requestPushPermission,
    pushPermission,
  } = useNotifications();

  if (!isOpen) return null;

  const getIcon = (type: DeviceNotification['type']) => {
    switch (type) {
      case 'device_offline':
        return <WifiOff className="w-5 h-5" />;
      case 'low_battery':
      case 'critical_battery':
        return <Battery className="w-5 h-5" />;
      case 'device_online':
        return <Wifi className="w-5 h-5" />;
      case 'alert':
        return <AlertTriangle className="w-5 h-5" />;
      case 'success':
        return <Sparkles className="w-5 h-5" />;
      default:
        return <Bell className="w-5 h-5" />;
    }
  };

  const getTypeStyles = (type: DeviceNotification['type']) => {
    switch (type) {
      case 'device_offline':
      case 'critical_battery':
        return 'bg-destructive/10 text-destructive';
      case 'low_battery':
      case 'alert':
        return 'bg-alert/10 text-alert';
      case 'device_online':
      case 'success':
        return 'bg-primary/10 text-primary';
      default:
        return 'bg-accent/10 text-accent';
    }
  };

  const formatTime = (date: Date) => {
    return formatDistanceToNow(date, { addSuffix: true, locale: th });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up max-h-[85vh] overflow-hidden flex flex-col">
        {/* Handle */}
        <div className="pt-3 pb-2">
          <div className="w-12 h-1.5 bg-muted rounded-full mx-auto" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-4 border-b border-border">
          <div>
            <h2 className="text-lg font-bold text-foreground">การแจ้งเตือน</h2>
            <p className="text-sm text-muted-foreground">
              {unreadCount > 0 ? `${unreadCount} รายการยังไม่ได้อ่าน` : 'ไม่มีการแจ้งเตือนใหม่'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
              title="ตั้งค่า"
            >
              <Settings className="w-5 h-5 text-muted-foreground" />
            </button>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="p-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                title="อ่านทั้งหมด"
              >
                <Check className="w-5 h-5" />
              </button>
            )}
            {notifications.length > 0 && (
              <button
                onClick={clearAll}
                className="p-2 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors"
                title="ลบทั้งหมด"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Push Notification Banner */}
        {pushPermission !== 'granted' && pushPermission !== 'unsupported' && (
          <div className="mx-5 mt-4 p-4 rounded-xl bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-primary/20">
                <BellRing className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-foreground text-sm">เปิดการแจ้งเตือน Push</p>
                <p className="text-xs text-muted-foreground mt-1">
                  รับแจ้งเตือนทันทีเมื่ออุปกรณ์ออฟไลน์หรือแบตเตอรี่ต่ำ แม้ไม่ได้เปิดแอป
                </p>
              </div>
              <button
                onClick={requestPushPermission}
                className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                เปิด
              </button>
            </div>
          </div>
        )}

        {/* Push Permission Status */}
        {pushPermission === 'granted' && (
          <div className="mx-5 mt-4 p-3 rounded-xl bg-primary/5 border border-primary/10 flex items-center gap-2">
            <BellRing className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary font-medium">การแจ้งเตือน Push เปิดอยู่</span>
          </div>
        )}

        {pushPermission === 'denied' && (
          <div className="mx-5 mt-4 p-3 rounded-xl bg-destructive/5 border border-destructive/10 flex items-center gap-2">
            <BellOff className="w-4 h-4 text-destructive" />
            <span className="text-sm text-destructive font-medium">การแจ้งเตือน Push ถูกปิด</span>
          </div>
        )}

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Bell className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-sm">ไม่มีการแจ้งเตือน</p>
            </div>
          ) : (
            notifications.map((notification, index) => (
              <div
                key={notification.id}
                onClick={() => markAsRead(notification.id)}
                className={`p-4 rounded-xl border transition-all animate-fade-in cursor-pointer ${
                  notification.read
                    ? 'bg-muted/30 border-border'
                    : 'bg-card border-primary/20 shadow-soft-sm'
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${getTypeStyles(notification.type)}`}>
                    {getIcon(notification.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-foreground truncate">{notification.title}</p>
                      {!notification.read && (
                        <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                    <p className="text-xs text-muted-foreground mt-2">{formatTime(notification.time)}</p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      clearNotification(notification.id);
                    }}
                    className="p-1.5 rounded-lg hover:bg-muted transition-colors opacity-50 hover:opacity-100"
                  >
                    <X className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Settings Modal */}
      <NotificationSettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />
    </div>
  );
};

export default NotificationsModal;
