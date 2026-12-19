import { useState } from 'react';
import { ChevronLeft, Droplets, CloudRain, Bell, AlertTriangle, CheckCircle2, Clock, Settings } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useFarm } from '@/hooks/useFarm';
import { addLog, deriveAlerts } from '@/lib/backend/farm';
import { read, write } from '@/lib/backend/store';
import { sendIotCommand } from '@/lib/iot';

interface AlertsScreenProps {
  onBack?: () => void;
}

interface Alert {
  id: string;
  type: 'water' | 'device' | 'weather' | 'harvest';
  title: string;
  description: string;
  time: string;
  isRead: boolean;
  severity: 'info' | 'warning' | 'critical';
  potName?: string;
  potId?: string;
}

type Settings = Record<Alert['type'], boolean>;
const DEFAULT_SETTINGS: Settings = { water: true, device: true, weather: true, harvest: true };

const AlertsScreen = ({ onBack }: AlertsScreenProps) => {
  const { user } = useAuth();
  const { farm, update } = useFarm();
  const uid = user?.id ?? 'guest';
  const [readIds, setReadIds] = useState<string[]>(() => read<string[]>(`alerts.read.${uid}`, []));
  const [notificationSettings, setSettingsState] = useState<Settings>(() => ({ ...DEFAULT_SETTINGS, ...read<Partial<Settings>>(`alerts.settings.${uid}`, {}) }));
  const [showSettings, setShowSettings] = useState(false);

  const setNotificationSettings = (next: Settings) => {
    setSettingsState(next);
    write(`alerts.settings.${uid}`, next);
  };
  const saveRead = (ids: string[]) => {
    setReadIds(ids);
    write(`alerts.read.${uid}`, ids);
  };

  // Alerts come from the farm itself, so they clear when the cause clears.
  const alerts: Alert[] = deriveAlerts(farm)
    .map((a): Alert => {
      const type: Alert['type'] = a.id.startsWith('dry-') ? 'water' : a.id.startsWith('hot-') ? 'weather' : a.id.startsWith('ready-') ? 'harvest' : 'device';
      const pot = farm.pots.find((p) => p.id === a.potId);
      const description =
        type === 'water' ? `${a.potName} ความชื้นดิน ${pot?.moisture}% ต่ำกว่า 30% ควรรดน้ำ`
        : type === 'weather' ? `${a.potName} ร้อนเกินไป ควรเปิดพัดลมหรือพ่นหมอก`
        : type === 'harvest' ? `${a.potName} Brix ล่าสุดถึงเป้า ${pot?.targetBrix}° แล้ว`
        : `${a.title} ตรวจสอบที่หน้า จัดการอุปกรณ์`;
      return {
        id: a.id,
        type,
        title: a.title,
        description,
        time: 'ตอนนี้',
        isRead: readIds.includes(a.id),
        severity: a.type === 'critical' ? 'critical' : a.type === 'warning' ? 'warning' : 'info',
        potName: a.potName,
        potId: a.potId,
      };
    })
    .filter((a) => notificationSettings[a.type]);

  const waterNow = async (alert: Alert) => {
    if (!alert.potId) return;
    try {
      const res = await sendIotCommand('water_all', alert.potId);
      update((f) => addLog(f, `รดน้ำ ${alert.potName} (จากการแจ้งเตือน)`));
      toast.success('ส่งคำสั่งเปิดปั๊มแล้ว', { description: res.simulated ? 'โหมดจำลอง ยังไม่ได้ต่อกล่องควบคุม' : undefined });
      markAsRead(alert.id);
    } catch {
      toast.error('ส่งคำสั่งไม่สำเร็จ ลองใหม่อีกครั้ง');
    }
  };

  const getAlertIcon = (type: Alert['type']) => {
    switch (type) {
      case 'water': return <Droplets className="w-5 h-5" />;
      case 'device': return <AlertTriangle className="w-5 h-5" />;
      case 'weather': return <CloudRain className="w-5 h-5" />;
      case 'harvest': return <CheckCircle2 className="w-5 h-5" />;
    }
  };

  const getAlertColor = (type: Alert['type'], severity: Alert['severity']) => {
    if (severity === 'critical') return 'bg-alert/10 text-alert border-alert/20';
    if (severity === 'warning') return 'bg-harvest/10 text-harvest border-harvest/20';
    switch (type) {
      case 'water': return 'bg-primary/10 text-primary border-primary/20';
      case 'device': return 'bg-alert/10 text-alert border-alert/20';
      case 'weather': return 'bg-accent/10 text-accent border-accent/20';
      case 'harvest': return 'bg-harvest/10 text-harvest border-harvest/20';
    }
  };

  function markAsRead(alertId: string) {
    if (!readIds.includes(alertId)) saveRead([...readIds, alertId]);
  }

  const markAllAsRead = () => {
    saveRead([...new Set([...readIds, ...alerts.map((a) => a.id)])]);
    toast.success('อ่านการแจ้งเตือนทั้งหมดแล้ว');
  };

  const unreadCount = alerts.filter(a => !a.isRead).length;

  const alertTypeLabels = {
    water: 'แจ้งเตือนดินแห้ง/รดน้ำ',
    weather: 'แจ้งเตือนอุณหภูมิสูง',
    device: 'แจ้งเตือนอุปกรณ์ออฟไลน์/แบตต่ำ',
    harvest: 'แจ้งเตือนเก็บเกี่ยว',
  };

  return (
    <div className="flex flex-col min-h-screen pb-24">
      {/* Header */}
      <header className="px-5 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                onClick={onBack}
                className="p-2 rounded-xl bg-card shadow-soft-md hover:shadow-soft-lg transition-shadow"
              >
                <ChevronLeft className="w-5 h-5 text-foreground" />
              </button>
            )}
            <div>
              <h1 className="text-xl font-bold text-foreground">การแจ้งเตือน</h1>
              <p className="text-sm text-muted-foreground">
                {unreadCount > 0 ? `${unreadCount} รายการใหม่` : 'ไม่มีรายการใหม่'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 rounded-xl transition-colors ${showSettings ? 'bg-primary/10 text-primary' : 'bg-card shadow-soft-md'}`}
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Notification Settings Panel */}
      {showSettings && (
        <section className="px-5 py-3">
          <div className="premium-card p-4 border-2 border-primary/20">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <Bell className="w-4 h-4 text-primary" />
              ตั้งค่าการแจ้งเตือน
            </h3>
            <div className="space-y-3">
              {Object.entries(alertTypeLabels).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between">
                  <span className="text-sm text-foreground">{label}</span>
                  <Switch
                    checked={notificationSettings[key as keyof typeof notificationSettings]}
                    onCheckedChange={(checked) =>
                      setNotificationSettings({ ...notificationSettings, [key]: checked })
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Quick Actions */}
      {unreadCount > 0 && (
        <section className="px-5 py-2">
          <button
            onClick={markAllAsRead}
            className="text-sm text-primary font-medium hover:underline"
          >
            อ่านทั้งหมด ({unreadCount})
          </button>
        </section>
      )}

      {/* Alerts List */}
      <section className="px-5 py-3">
        <div className="space-y-3">
          {alerts.map((alert, index) => (
            <div
              key={alert.id}
              onClick={() => markAsRead(alert.id)}
              className={`premium-card p-4 animate-fade-in cursor-pointer transition-all hover:shadow-soft-lg ${
                !alert.isRead ? 'border-l-4 border-l-primary' : 'opacity-75'
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-start gap-3">
                {/* Icon */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${getAlertColor(alert.type, alert.severity)}`}>
                  {getAlertIcon(alert.type)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className={`font-semibold ${!alert.isRead ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {alert.title}
                    </h3>
                    {!alert.isRead && (
                      <span className="w-2 h-2 rounded-full bg-primary" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{alert.description}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span>{alert.time}</span>
                    {alert.potName && (
                      <>
                        <span>•</span>
                        <span>{alert.potName}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Action */}
                {alert.type === 'water' && !alert.isRead && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      void waterNow(alert);
                    }}
                    className="px-3 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-medium"
                  >
                    เปิดปั๊ม
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Empty State */}
      {alerts.length === 0 && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Bell className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-foreground mb-2">ไม่มีการแจ้งเตือน</h3>
            <p className="text-sm text-muted-foreground">คุณจะได้รับการแจ้งเตือนที่นี่</p>
          </div>
        </div>
      )}

      {/* Info Card */}
      <section className="px-5 py-3">
        <div className="premium-card p-4 bg-accent/5 border border-accent/20">
          <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-accent" />
            ประเภทการแจ้งเตือน
          </h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Droplets className="w-3 h-3 text-primary" />
              <span>รดน้ำ/ความชื้น</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <CloudRain className="w-3 h-3 text-accent" />
              <span>อุณหภูมิสูง</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <CheckCircle2 className="w-3 h-3 text-harvest" />
              <span>พร้อมเก็บเกี่ยว</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <AlertTriangle className="w-3 h-3 text-alert" />
              <span>อุปกรณ์</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AlertsScreen;
