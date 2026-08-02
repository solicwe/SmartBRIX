import { useState } from 'react';
import {
  X, Smartphone, Wifi, WifiOff, Battery, RotateCcw, Trash2,
  Bell, Zap, Clock, MapPin, Info, Check, AlertTriangle,
  RefreshCw, Thermometer, Droplets, Sun, Radio, BarChart3
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { toast } from 'sonner';
import DeviceHistoryGraphs from '@/components/DeviceHistoryGraphs';

interface Device {
  id: string;
  name: string;
  type: string;
  status: 'online' | 'offline';
  battery: number;
  signal: number;
  lastSeen: string;
  potName?: string;
  firmware?: string;
  macAddress?: string;
}

interface DeviceSettingsPanelProps {
  device: Device;
  isOpen: boolean;
  onClose: () => void;
  onDeviceUpdate?: (device: Device) => void;
  onDeviceRemove?: (deviceId: string) => void;
}

const DeviceSettingsPanel = ({
  device,
  isOpen,
  onClose,
  onDeviceUpdate,
  onDeviceRemove
}: DeviceSettingsPanelProps) => {
  const [deviceName, setDeviceName] = useState(device.name);
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [lowBatteryAlert, setLowBatteryAlert] = useState(20);
  const [sampleRate, setSampleRate] = useState(5); // minutes
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    onDeviceUpdate?.({ ...device, name: deviceName });
    toast.success('บันทึกการตั้งค่าเรียบร้อย');
    onClose();
  };

  const handleCalibrate = async () => {
    setIsCalibrating(true);
    toast.info('กำลังปรับเทียบ Sensor...', {
      description: 'กรุณารอสักครู่',
    });

    // Simulate calibration
    await new Promise(resolve => setTimeout(resolve, 3000));

    setIsCalibrating(false);
    toast.success('ปรับเทียบเสร็จสมบูรณ์', {
      description: 'Sensor พร้อมใช้งาน',
    });
  };

  const handleRestart = () => {
    toast.info('กำลังรีสตาร์ทอุปกรณ์...', {
      description: `${device.name} จะกลับมาออนไลน์ใน 30 วินาที`,
    });
  };

  const handleFactoryReset = () => {
    toast.warning('รีเซ็ตเป็นค่าโรงงาน', {
      description: 'อุปกรณ์จะถูกรีเซ็ตและต้องเชื่อมต่อใหม่',
    });
    setShowDeleteConfirm(false);
  };

  const handleRemoveDevice = () => {
    onDeviceRemove?.(device.id);
    toast.success('ลบอุปกรณ์เรียบร้อย');
    onClose();
  };

  const getSensorTypeIcon = () => {
    switch (device.type) {
      case 'Sensor':
        if (device.name.toLowerCase().includes('moisture')) return Droplets;
        if (device.name.toLowerCase().includes('temp')) return Thermometer;
        if (device.name.toLowerCase().includes('light')) return Sun;
        return Radio;
      case 'Actuator':
        return Zap;
      default:
        return Smartphone;
    }
  };

  const SensorIcon = getSensorTypeIcon();

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up max-h-[90vh] overflow-hidden flex flex-col">
        {/* Handle */}
        <div className="pt-3 pb-2">
          <div className="w-12 h-1.5 bg-muted rounded-full mx-auto" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${
              device.status === 'online' ? 'bg-primary/10' : 'bg-destructive/10'
            }`}>
              <SensorIcon className={`w-6 h-6 ${
                device.status === 'online' ? 'text-primary' : 'text-destructive'
              }`} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">ตั้งค่าอุปกรณ์</h2>
              <div className="flex items-center gap-2">
                {device.status === 'online' ? (
                  <span className="flex items-center gap-1 text-xs text-primary">
                    <Wifi className="w-3 h-3" /> ออนไลน์
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs text-destructive">
                    <WifiOff className="w-3 h-3" /> ออฟไลน์
                  </span>
                )}
              </div>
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
          {/* Device Info Card */}
          <div className="premium-card p-4">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Info className="w-4 h-4 text-muted-foreground" />
              ข้อมูลอุปกรณ์
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">ประเภท</p>
                <p className="font-medium text-foreground">{device.type}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">เชื่อมต่อกับ</p>
                <p className="font-medium text-foreground">{device.potName || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Firmware</p>
                <p className="font-medium text-foreground">{device.firmware || 'v2.1.4'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">MAC Address</p>
                <p className="font-medium text-foreground font-mono text-xs">{device.macAddress || 'A4:C1:38:XX:XX:XX'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">แบตเตอรี่</p>
                <div className="flex items-center gap-1">
                  <Battery className={`w-4 h-4 ${
                    device.battery > 50 ? 'text-primary' :
                    device.battery > 20 ? 'text-alert' : 'text-destructive'
                  }`} />
                  <span className="font-medium text-foreground">{device.battery}%</span>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">ออนไลน์ล่าสุด</p>
                <p className="font-medium text-foreground">{device.lastSeen}</p>
              </div>
            </div>
          </div>

          {/* History Graphs Toggle */}
          <div className="premium-card p-4">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="w-full flex items-center justify-between"
            >
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-muted-foreground" />
                ประวัติ 7 วัน
              </h3>
              <span className={`text-xs px-2 py-1 rounded-full ${
                showHistory ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
              }`}>
                {showHistory ? 'ซ่อน' : 'ดู'}
              </span>
            </button>

            {showHistory && (
              <div className="mt-4 animate-fade-in">
                <DeviceHistoryGraphs deviceId={device.id} deviceName={device.name} />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-muted-foreground" />
              ชื่ออุปกรณ์
            </label>
            <input
              type="text"
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 text-foreground"
              placeholder="ตั้งชื่ออุปกรณ์"
            />
          </div>

          {/* Notifications */}
          <div className="premium-card p-4 space-y-4">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Bell className="w-4 h-4 text-muted-foreground" />
              การแจ้งเตือน
            </h3>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">เปิดการแจ้งเตือน</p>
                <p className="text-xs text-muted-foreground">รับแจ้งเตือนเมื่ออุปกรณ์มีปัญหา</p>
              </div>
              <Switch checked={alertsEnabled} onCheckedChange={setAlertsEnabled} />
            </div>

            {alertsEnabled && (
              <div className="space-y-3 pt-2 border-t border-border">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-foreground">แจ้งเตือนแบตเตอรี่ต่ำ</p>
                    <span className="text-sm font-medium text-primary">{lowBatteryAlert}%</span>
                  </div>
                  <Slider
                    value={[lowBatteryAlert]}
                    onValueChange={(value) => setLowBatteryAlert(value[0])}
                    max={50}
                    min={5}
                    step={5}
                    className="w-full"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Sampling Rate */}
          <div className="premium-card p-4 space-y-4">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              อัตราการอ่านค่า
            </h3>

            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-foreground">ความถี่ในการอ่าน Sensor</p>
                <span className="text-sm font-medium text-primary">ทุก {sampleRate} นาที</span>
              </div>
              <Slider
                value={[sampleRate]}
                onValueChange={(value) => setSampleRate(value[0])}
                max={30}
                min={1}
                step={1}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground mt-2">
                ยิ่งถี่ยิ่งใช้แบตเตอรี่มาก • แนะนำ: 5-10 นาที
              </p>
            </div>
          </div>

          {/* Calibration */}
          {device.type === 'Sensor' && (
            <div className="premium-card p-4 space-y-4">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-muted-foreground" />
                การปรับเทียบ (Calibration)
              </h3>

              <p className="text-xs text-muted-foreground">
                ปรับเทียบ Sensor เพื่อความแม่นยำในการอ่านค่า แนะนำให้ทำทุก 30 วัน
              </p>

              <button
                onClick={handleCalibrate}
                disabled={isCalibrating || device.status === 'offline'}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-accent/10 text-accent font-medium hover:bg-accent/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isCalibrating ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    กำลังปรับเทียบ...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-5 h-5" />
                    เริ่มปรับเทียบ Sensor
                  </>
                )}
              </button>
            </div>
          )}

          {/* Device Actions */}
          <div className="premium-card p-4 space-y-3">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Zap className="w-4 h-4 text-muted-foreground" />
              การดำเนินการ
            </h3>

            <button
              onClick={handleRestart}
              disabled={device.status === 'offline'}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-muted text-foreground font-medium hover:bg-muted/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-5 h-5" />
              รีสตาร์ทอุปกรณ์
            </button>

            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-destructive/10 text-destructive font-medium hover:bg-destructive/20 transition-colors"
            >
              <Trash2 className="w-5 h-5" />
              ลบอุปกรณ์ออกจากระบบ
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-border">
          <button
            onClick={handleSave}
            className="w-full btn-gradient flex items-center justify-center gap-2"
          >
            <Check className="w-5 h-5" />
            บันทึกการตั้งค่า
          </button>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-card rounded-2xl p-5 mx-5 shadow-2xl max-w-sm animate-scale-in">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-full bg-destructive/10">
                  <AlertTriangle className="w-6 h-6 text-destructive" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">ลบอุปกรณ์?</h3>
                  <p className="text-sm text-muted-foreground">การดำเนินการนี้ไม่สามารถย้อนกลับได้</p>
                </div>
              </div>

              <p className="text-sm text-muted-foreground mb-4">
                คุณจะต้องเชื่อมต่ออุปกรณ์ <strong>{device.name}</strong> ใหม่หากต้องการใช้งานอีกครั้ง
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 px-4 py-3 rounded-xl bg-muted text-foreground font-medium hover:bg-muted/80 transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleRemoveDevice}
                  className="flex-1 px-4 py-3 rounded-xl bg-destructive text-white font-medium hover:bg-destructive/90 transition-colors"
                >
                  ลบอุปกรณ์
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeviceSettingsPanel;
