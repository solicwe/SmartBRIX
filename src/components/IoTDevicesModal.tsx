import { useState } from 'react';
import { X, Smartphone, Wifi, WifiOff, Battery, Settings, Power } from 'lucide-react';
import { toast } from 'sonner';
import DeviceSettingsPanel from '@/components/DeviceSettingsPanel';
import AddDeviceModal from '@/components/AddDeviceModal';

interface Device {
  id: string;
  name: string;
  type: string;
  deviceType: 'sensor' | 'actuator';
  status: 'online' | 'offline';
  battery: number;
  signal: number;
  lastSeen: string;
  potName?: string;
  firmware?: string;
  macAddress?: string;
  isOn?: boolean;
  autoMode?: boolean;
}

const initialDevices: Device[] = [
  { id: '1', name: 'Sensor Hub #01', type: 'Hub', deviceType: 'sensor', status: 'online', battery: 95, signal: 4, lastSeen: 'Now', potName: 'Melon Farm', firmware: 'v2.1.4', macAddress: 'A4:C1:38:1A:2B:3C' },
  { id: '2', name: 'Moisture Sensor A', type: 'Sensor', deviceType: 'sensor', status: 'online', battery: 78, signal: 3, lastSeen: '2 min ago', potName: 'Melon Pot A', firmware: 'v1.8.2', macAddress: 'A4:C1:38:4D:5E:6F' },
  { id: 'pump-1', name: 'ปั๊มน้ำ #01', type: 'Pump', deviceType: 'actuator', status: 'online', battery: 100, signal: 5, lastSeen: 'Now', potName: 'Melon Farm', firmware: 'v3.0.1', macAddress: 'A4:C1:38:JK:LM:NO', isOn: false, autoMode: true },
  { id: 'fan-1', name: 'พัดลมระบาย #01', type: 'Fan', deviceType: 'actuator', status: 'online', battery: 100, signal: 4, lastSeen: 'Now', potName: 'Greenhouse', firmware: 'v2.5.0', macAddress: 'A4:C1:38:AB:CD:EF', isOn: true, autoMode: true },
  { id: 'misting-1', name: 'ระบบพ่นหมอก #01', type: 'Misting', deviceType: 'actuator', status: 'online', battery: 100, signal: 5, lastSeen: '5 min ago', potName: 'Greenhouse', firmware: 'v2.2.0', macAddress: 'A4:C1:38:GH:IJ:KL', isOn: false, autoMode: false },
  { id: 'valve-1', name: 'วาล์วน้ำ #01', type: 'Valve', deviceType: 'actuator', status: 'online', battery: 100, signal: 4, lastSeen: 'Now', potName: 'Tomato Section', firmware: 'v1.5.0', macAddress: 'A4:C1:38:MN:OP:QR', isOn: true, autoMode: true },
  { id: '5', name: 'Light Sensor C', type: 'Sensor', deviceType: 'sensor', status: 'offline', battery: 12, signal: 0, lastSeen: '2 days ago', potName: 'Strawberry #03', firmware: 'v1.7.0', macAddress: 'A4:C1:38:PQ:RS:TU' },
  { id: '6', name: 'Temp/Humidity #01', type: 'Sensor', deviceType: 'sensor', status: 'online', battery: 65, signal: 3, lastSeen: '30 sec ago', potName: 'Greenhouse', firmware: 'v2.0.3', macAddress: 'A4:C1:38:VW:XY:Z1' },
];

interface IoTDevicesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const IoTDevicesModal = ({ isOpen, onClose }: IoTDevicesModalProps) => {
  const [devices, setDevices] = useState<Device[]>(initialDevices);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [showAddDevice, setShowAddDevice] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'sensors' | 'actuators'>('all');

  if (!isOpen) return null;

  const filteredDevices = devices.filter(d => {
    if (activeTab === 'sensors') return d.deviceType === 'sensor';
    if (activeTab === 'actuators') return d.deviceType === 'actuator';
    return true;
  });

  const onlineDevices = devices.filter(d => d.status === 'online').length;
  const actuators = devices.filter(d => d.deviceType === 'actuator');
  const activeActuators = actuators.filter(d => d.isOn).length;

  const handleDeviceSettings = (device: Device) => {
    setSelectedDevice(device);
  };

  const handleDeviceUpdate = (updatedDevice: Device) => {
    setDevices(prev => prev.map(d => d.id === updatedDevice.id ? updatedDevice : d));
  };

  const handleDeviceRemove = (deviceId: string) => {
    setDevices(prev => prev.filter(d => d.id !== deviceId));
  };

  const toggleDevice = (deviceId: string) => {
    setDevices(prev => prev.map(d => {
      if (d.id === deviceId && d.deviceType === 'actuator') {
        const newState = !d.isOn;
        toast.success(
          newState ? `${d.name} เปิดแล้ว` : `⏹${d.name} ปิดแล้ว`,
          { description: 'สั่งการด้วยตนเอง' }
        );
        return { ...d, isOn: newState };
      }
      return d;
    }));
  };

  const toggleAutoMode = (deviceId: string) => {
    setDevices(prev => prev.map(d => {
      if (d.id === deviceId && d.deviceType === 'actuator') {
        toast.info(
          d.autoMode ? `${d.name} เปลี่ยนเป็นแมนนวล` : `${d.name} เปลี่ยนเป็นอัตโนมัติ`
        );
        return { ...d, autoMode: !d.autoMode };
      }
      return d;
    }));
  };

  const getBatteryColor = (level: number) => {
    if (level > 50) return 'text-primary';
    if (level > 20) return 'text-alert';
    return 'text-destructive';
  };

  const getSignalBars = (level: number) => {
    return (
      <div className="flex items-end gap-0.5 h-4">
        {[1, 2, 3, 4, 5].map((bar) => (
          <div
            key={bar}
            className={`w-1 rounded-sm ${
              bar <= level ? 'bg-primary' : 'bg-muted'
            }`}
            style={{ height: `${bar * 3 + 2}px` }}
          />
        ))}
      </div>
    );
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
            <h2 className="text-lg font-bold text-foreground">อุปกรณ์ IoT</h2>
            <p className="text-sm text-muted-foreground">
              {onlineDevices}/{devices.length} ออนไลน์ • {activeActuators} กำลังทำงาน
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 py-3 flex gap-2">
          {[
            { id: 'all', label: 'ทั้งหมด' },
            { id: 'sensors', label: 'เซ็นเซอร์' },
            { id: 'actuators', label: 'ควบคุม (ปั๊ม/พัดลม)' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Summary Stats */}
        <div className="px-5 py-3 grid grid-cols-3 gap-3 border-b border-border">
          <div className="text-center p-3 rounded-xl bg-primary/5">
            <p className="text-xl font-bold text-primary">{onlineDevices}</p>
            <p className="text-xs text-muted-foreground">ออนไลน์</p>
          </div>
          <div className="text-center p-3 rounded-xl bg-destructive/5">
            <p className="text-xl font-bold text-destructive">{devices.length - onlineDevices}</p>
            <p className="text-xs text-muted-foreground">ออฟไลน์</p>
          </div>
          <div className="text-center p-3 rounded-xl bg-alert/5">
            <p className="text-xl font-bold text-alert">{devices.filter(d => d.battery < 30).length}</p>
            <p className="text-xs text-muted-foreground">แบตต่ำ</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {filteredDevices.map((device, index) => (
            <div
              key={device.id}
              className={`premium-card p-4 animate-fade-in ${
                device.status === 'offline' ? 'opacity-60' : ''
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-center gap-3">
                {/* Icon */}
                <div className={`p-3 rounded-xl ${
                  device.status === 'online'
                    ? device.deviceType === 'actuator' && device.isOn
                      ? 'bg-primary/20'
                      : 'bg-primary/10'
                    : 'bg-muted'
                }`}>
                  <Smartphone className={`w-5 h-5 ${
                    device.status === 'online'
                      ? device.deviceType === 'actuator' && device.isOn
                        ? 'text-primary'
                        : 'text-primary'
                      : 'text-muted-foreground'
                  }`} />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground truncate">{device.name}</h3>
                    {device.status === 'online' ? (
                      <Wifi className="w-4 h-4 text-primary flex-shrink-0" />
                    ) : (
                      <WifiOff className="w-4 h-4 text-destructive flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{device.type} • {device.potName}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>อัปเดต: {device.lastSeen}</span>
                    {device.deviceType === 'actuator' && (
                      <span>• {device.autoMode ? 'อัตโนมัติ' : 'แมนนวล'}</span>
                    )}
                  </div>
                </div>

                {/* Stats & Controls */}
                <div className="flex items-center gap-2">
                  {/* Battery */}
                  <div className="flex items-center gap-1">
                    <Battery className={`w-4 h-4 ${getBatteryColor(device.battery)}`} />
                    <span className={`text-xs font-medium ${getBatteryColor(device.battery)}`}>
                      {device.battery}%
                    </span>
                  </div>

                  {/* Signal */}
                  {getSignalBars(device.signal)}

                  {/* Actuator Controls */}
                  {device.deviceType === 'actuator' && device.status === 'online' && (
                    <>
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
                          device.isOn
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted hover:bg-muted/80'
                        }`}
                      >
                        <Power className="w-4 h-4" />
                      </button>
                    </>
                  )}

                  {/* Settings */}
                  <button
                    onClick={() => handleDeviceSettings(device)}
                    className="p-2 rounded-lg hover:bg-muted transition-colors"
                  >
                    <Settings className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add Device Button */}
        <div className="p-5 border-t border-border">
          <button
            onClick={() => setShowAddDevice(true)}
            className="w-full btn-gradient flex items-center justify-center gap-2"
          >
            <Smartphone className="w-5 h-5" />
            เพิ่มอุปกรณ์ใหม่
          </button>
        </div>
      </div>

      {/* Device Settings Panel */}
      {selectedDevice && (
        <DeviceSettingsPanel
          device={selectedDevice}
          isOpen={!!selectedDevice}
          onClose={() => setSelectedDevice(null)}
          onDeviceUpdate={handleDeviceUpdate}
          onDeviceRemove={handleDeviceRemove}
        />
      )}

      {/* Add Device Modal */}
      <AddDeviceModal
        isOpen={showAddDevice}
        onClose={() => setShowAddDevice(false)}
        onDeviceAdded={(newDevice) => {
          setDevices(prev => [...prev, newDevice as Device]);
          setShowAddDevice(false);
        }}
      />
    </div>
  );
};

export default IoTDevicesModal;