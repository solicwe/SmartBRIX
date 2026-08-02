import { X, Bell, Settings, WifiOff, Battery, BatteryLow, Wifi, Sparkles, FileText, SlidersHorizontal, BellRing, Volume2, Vibrate } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useNotifications, NotificationPreferences } from '@/hooks/useNotifications';

interface NotificationSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SettingItemProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  enabled: boolean;
  onToggle: (value: boolean) => void;
  iconBgClass?: string;
}

const SettingItem = ({ icon, title, description, enabled, onToggle, iconBgClass = 'bg-primary/10 text-primary' }: SettingItemProps) => (
  <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors">
    <div className={`p-2 rounded-lg ${iconBgClass}`}>
      {icon}
    </div>
    <div className="flex-1 min-w-0">
      <p className="font-medium text-foreground text-sm">{title}</p>
      <p className="text-xs text-muted-foreground truncate">{description}</p>
    </div>
    <Switch
      checked={enabled}
      onCheckedChange={onToggle}
    />
  </div>
);

const NotificationSettingsModal = ({ isOpen, onClose }: NotificationSettingsModalProps) => {
  const { preferences, updatePreference, requestPushPermission, pushPermission } = useNotifications();

  if (!isOpen) return null;

  const deviceAlerts: Array<{
    key: keyof NotificationPreferences;
    icon: React.ReactNode;
    title: string;
    description: string;
    iconBgClass: string;
  }> = [
    {
      key: 'deviceOffline',
      icon: <WifiOff className="w-4 h-4" />,
      title: 'อุปกรณ์ออฟไลน์',
      description: 'แจ้งเตือนเมื่ออุปกรณ์ไม่ตอบสนอง',
      iconBgClass: 'bg-destructive/10 text-destructive',
    },
    {
      key: 'criticalBattery',
      icon: <Battery className="w-4 h-4" />,
      title: 'แบตเตอรี่วิกฤต',
      description: 'แจ้งเตือนเมื่อแบตเตอรี่ต่ำกว่า 15%',
      iconBgClass: 'bg-destructive/10 text-destructive',
    },
    {
      key: 'lowBattery',
      icon: <BatteryLow className="w-4 h-4" />,
      title: 'แบตเตอรี่ต่ำ',
      description: 'แจ้งเตือนเมื่อแบตเตอรี่ต่ำกว่า 30%',
      iconBgClass: 'bg-alert/10 text-alert',
    },
    {
      key: 'deviceOnline',
      icon: <Wifi className="w-4 h-4" />,
      title: 'อุปกรณ์กลับมาออนไลน์',
      description: 'แจ้งเตือนเมื่ออุปกรณ์เชื่อมต่อสำเร็จ',
      iconBgClass: 'bg-primary/10 text-primary',
    },
  ];

  const farmAlerts: Array<{
    key: keyof NotificationPreferences;
    icon: React.ReactNode;
    title: string;
    description: string;
    iconBgClass: string;
  }> = [
    {
      key: 'harvestReady',
      icon: <Sparkles className="w-4 h-4" />,
      title: 'พร้อมเก็บเกี่ยว',
      description: 'แจ้งเตือนเมื่อผลผลิตถึงระดับ Brix ที่ตั้งไว้',
      iconBgClass: 'bg-primary/10 text-primary',
    },
    {
      key: 'dailyReport',
      icon: <FileText className="w-4 h-4" />,
      title: 'รายงานประจำวัน',
      description: 'สรุปผลการทำงานของสวนทุกวัน',
      iconBgClass: 'bg-accent/10 text-accent',
    },
    {
      key: 'autoAdjustment',
      icon: <SlidersHorizontal className="w-4 h-4" />,
      title: 'การปรับสูตรอัตโนมัติ',
      description: 'แจ้งเตือนเมื่อระบบปรับรอบน้ำหรือพ่นหมอกให้',
      iconBgClass: 'bg-accent/10 text-accent',
    },
  ];

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up max-h-[90vh] overflow-hidden flex flex-col">
        {/* Handle */}
        <div className="pt-3 pb-2">
          <div className="w-12 h-1.5 bg-muted rounded-full mx-auto" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <Settings className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">ตั้งค่าการแจ้งเตือน</h2>
              <p className="text-sm text-muted-foreground">เลือกประเภทที่ต้องการรับ</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Push Notification Settings */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <BellRing className="w-4 h-4" />
              การแจ้งเตือน Push
            </h3>

            {pushPermission !== 'granted' && pushPermission !== 'unsupported' && (
              <button
                onClick={requestPushPermission}
                className="w-full p-4 rounded-xl bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/20">
                    <BellRing className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-foreground text-sm">เปิดการแจ้งเตือน Push</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      รับแจ้งเตือนแม้ไม่ได้เปิดแอป
                    </p>
                  </div>
                  <span className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium">
                    เปิด
                  </span>
                </div>
              </button>
            )}

            {pushPermission === 'granted' && (
              <div className="space-y-1">
                <SettingItem
                  icon={<BellRing className="w-4 h-4" />}
                  title="Push Notifications"
                  description="แจ้งเตือนผ่านเบราว์เซอร์"
                  enabled={preferences.pushEnabled}
                  onToggle={(value) => updatePreference('pushEnabled', value)}
                  iconBgClass="bg-primary/10 text-primary"
                />
                <SettingItem
                  icon={<Volume2 className="w-4 h-4" />}
                  title="เสียงแจ้งเตือน"
                  description="เปิดเสียงเมื่อมีการแจ้งเตือน"
                  enabled={preferences.soundEnabled}
                  onToggle={(value) => updatePreference('soundEnabled', value)}
                  iconBgClass="bg-accent/10 text-accent"
                />
                <SettingItem
                  icon={<Vibrate className="w-4 h-4" />}
                  title="สั่น"
                  description="สั่นเมื่อมีการแจ้งเตือน (มือถือ)"
                  enabled={preferences.vibrationEnabled}
                  onToggle={(value) => updatePreference('vibrationEnabled', value)}
                  iconBgClass="bg-accent/10 text-accent"
                />
              </div>
            )}
          </div>

          {/* Device Alerts */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <WifiOff className="w-4 h-4" />
              การแจ้งเตือนอุปกรณ์
            </h3>
            <div className="space-y-1">
              {deviceAlerts.map((item) => (
                <SettingItem
                  key={item.key}
                  icon={item.icon}
                  title={item.title}
                  description={item.description}
                  enabled={preferences[item.key]}
                  onToggle={(value) => updatePreference(item.key, value)}
                  iconBgClass={item.iconBgClass}
                />
              ))}
            </div>
          </div>

          {/* Farm Alerts */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Bell className="w-4 h-4" />
              การแจ้งเตือนฟาร์ม
            </h3>
            <div className="space-y-1">
              {farmAlerts.map((item) => (
                <SettingItem
                  key={item.key}
                  icon={item.icon}
                  title={item.title}
                  description={item.description}
                  enabled={preferences[item.key]}
                  onToggle={(value) => updatePreference(item.key, value)}
                  iconBgClass={item.iconBgClass}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-border">
          <button
            onClick={onClose}
            className="w-full btn-gradient"
          >
            บันทึก
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationSettingsModal;
