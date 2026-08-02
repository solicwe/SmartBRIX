import { useState, useEffect } from 'react';
import { Power, Droplets, Wind, Gauge, Thermometer, CloudRain, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';

interface DeviceStatus {
  id: string;
  name: string;
  type: 'pump' | 'fan' | 'misting' | 'valve';
  status: 'on' | 'off' | 'error';
  lastAction?: string;
  autoMode: boolean;
}

interface HardwareStatusPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const initialDevices: DeviceStatus[] = [
  { id: 'pump-1', name: 'ปั๊มน้ำ #01', type: 'pump', status: 'off', lastAction: '10:30', autoMode: true },
  { id: 'pump-2', name: 'ปั๊มน้ำ #02', type: 'pump', status: 'off', autoMode: true },
  { id: 'fan-1', name: 'พัดลมระบาย #01', type: 'fan', status: 'on', lastAction: '10:45', autoMode: true },
  { id: 'misting-1', name: 'ระบบพ่นหมอก #01', type: 'misting', status: 'off', lastAction: '09:15', autoMode: false },
  { id: 'valve-1', name: 'วาล์วน้ำ #01', type: 'valve', status: 'on', autoMode: true },
];

const HardwareStatusPanel = ({ isOpen, onClose }: HardwareStatusPanelProps) => {
  const [devices, setDevices] = useState<DeviceStatus[]>(initialDevices);
  const [actionLog, setActionLog] = useState<string[]>([
    '10:45 - พัดลม #01 เปิดอัตโนมัติ (อุณหภูมิ > 35°C)',
    '10:30 - ปั๊ม #01 ปิด (ความชื้นถึง 60%)',
    '09:15 - พ่นหมอก #01 ปิด (ความชื้นอากาศ 70%)',
    '08:00 - ปั๊ม #01 เปิดอัตโนมัติ (ความชื้นดิน < 30%)',
  ]);

  if (!isOpen) return null;

  const getIcon = (type: DeviceStatus['type']) => {
    switch (type) {
      case 'pump': return Droplets;
      case 'fan': return Wind;
      case 'misting': return CloudRain;
      case 'valve': return Gauge;
    }
  };

  const getStatusColor = (status: DeviceStatus['status']) => {
    switch (status) {
      case 'on': return 'bg-primary text-primary-foreground';
      case 'off': return 'bg-muted text-muted-foreground';
      case 'error': return 'bg-destructive text-destructive-foreground';
    }
  };

  const getStatusText = (status: DeviceStatus['status']) => {
    switch (status) {
      case 'on': return 'เปิด';
      case 'off': return 'ปิด';
      case 'error': return 'ผิดพลาด';
    }
  };

  const toggleDevice = (deviceId: string) => {
    setDevices(prev => prev.map(d => {
      if (d.id === deviceId) {
        const newStatus = d.status === 'on' ? 'off' : 'on';
        const action = `${new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} - ${d.name} ${newStatus === 'on' ? 'เปิด' : 'ปิด'} (สั่งมือ)`;
        setActionLog(prev => [action, ...prev.slice(0, 9)]);

        toast.success(
          newStatus === 'on' ? `${d.name} เปิดแล้ว` : `⏹${d.name} ปิดแล้ว`,
          { description: 'สั่งการด้วยตนเอง' }
        );

        return { ...d, status: newStatus, lastAction: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) };
      }
      return d;
    }));
  };

  const toggleAutoMode = (deviceId: string) => {
    setDevices(prev => prev.map(d => {
      if (d.id === deviceId) {
        toast.info(
          d.autoMode ? `${d.name} เปลี่ยนเป็นโหมดแมนนวล` : `${d.name} เปลี่ยนเป็นโหมดอัตโนมัติ`
        );
        return { ...d, autoMode: !d.autoMode };
      }
      return d;
    }));
  };

  const activeCount = devices.filter(d => d.status === 'on').length;
  const errorCount = devices.filter(d => d.status === 'error').length;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-card pt-3 pb-2 z-10">
          <div className="w-12 h-1.5 bg-muted rounded-full mx-auto" />
        </div>

        <div className="px-5 pb-8">
          <h2 className="text-lg font-bold text-foreground mb-1">สถานะอุปกรณ์ Hardware</h2>
          <p className="text-sm text-muted-foreground mb-4">ควบคุมและติดตามอุปกรณ์ IoT แบบเรียลไทม์</p>

          {/* Summary */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="premium-card p-3 text-center bg-primary/5">
              <CheckCircle2 className="w-5 h-5 text-primary mx-auto mb-1" />
              <p className="text-lg font-bold text-primary">{activeCount}</p>
              <p className="text-xs text-muted-foreground">กำลังทำงาน</p>
            </div>
            <div className="premium-card p-3 text-center bg-muted/50">
              <XCircle className="w-5 h-5 text-muted-foreground mx-auto mb-1" />
              <p className="text-lg font-bold text-foreground">{devices.length - activeCount - errorCount}</p>
              <p className="text-xs text-muted-foreground">ปิดอยู่</p>
            </div>
            <div className="premium-card p-3 text-center bg-destructive/5">
              <AlertTriangle className="w-5 h-5 text-destructive mx-auto mb-1" />
              <p className="text-lg font-bold text-destructive">{errorCount}</p>
              <p className="text-xs text-muted-foreground">ผิดพลาด</p>
            </div>
          </div>

          {/* Device List */}
          <h3 className="font-semibold text-foreground mb-3">อุปกรณ์ทั้งหมด</h3>
          <div className="space-y-2 mb-6">
            {devices.map(device => {
              const Icon = getIcon(device.type);
              return (
                <div key={device.id} className="premium-card p-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${device.status === 'on' ? 'bg-primary/10' : 'bg-muted'}`}>
                      <Icon className={`w-5 h-5 ${device.status === 'on' ? 'text-primary' : 'text-muted-foreground'}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">{device.name}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(device.status)}`}>
                          {getStatusText(device.status)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {device.lastAction && <span>ล่าสุด: {device.lastAction}</span>}
                        <span>• {device.autoMode ? 'อัตโนมัติ' : 'แมนนวล'}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleAutoMode(device.id)}
                        className={`px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
                          device.autoMode
                            ? 'bg-accent/10 text-accent'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {device.autoMode ? 'Auto' : 'Manual'}
                      </button>
                      <button
                        onClick={() => toggleDevice(device.id)}
                        className={`p-2 rounded-xl transition-colors ${
                          device.status === 'on'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted hover:bg-muted/80'
                        }`}
                      >
                        <Power className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action Log */}
          <h3 className="font-semibold text-foreground mb-3">บันทึกการทำงาน</h3>
          <div className="premium-card p-3 bg-muted/30 max-h-40 overflow-y-auto">
            <div className="space-y-1 text-xs font-mono text-muted-foreground">
              {actionLog.map((log, idx) => (
                <p key={idx} className="py-1 border-b border-border/50 last:border-0">
                  {log}
                </p>
              ))}
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full mt-4 py-3 rounded-xl bg-muted text-foreground font-medium hover:bg-muted/80 transition-colors"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
};

export default HardwareStatusPanel;
