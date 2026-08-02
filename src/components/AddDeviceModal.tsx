import { useState, useEffect, useRef } from 'react';
import {
  X, Smartphone, QrCode, Wifi, Check, AlertTriangle,
  Camera, Loader2, ChevronRight, Zap, Radio, Droplets, Thermometer, Sun
} from 'lucide-react';
import { toast } from 'sonner';

interface AddDeviceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDeviceAdded?: (device: any) => void;
}

type Step = 'intro' | 'scanning' | 'connecting' | 'configure' | 'success';

interface DetectedDevice {
  id: string;
  name: string;
  type: string;
  macAddress: string;
  firmware: string;
}

const AddDeviceModal = ({ isOpen, onClose, onDeviceAdded }: AddDeviceModalProps) => {
  const [step, setStep] = useState<Step>('intro');
  const [isScanning, setIsScanning] = useState(false);
  const [detectedDevice, setDetectedDevice] = useState<DetectedDevice | null>(null);
  const [deviceName, setDeviceName] = useState('');
  const [selectedPot, setSelectedPot] = useState('');
  const [connectionProgress, setConnectionProgress] = useState(0);
  const scannerRef = useRef<any>(null);
  const videoRef = useRef<HTMLDivElement>(null);

  // Available pots for assignment
  const availablePots = [
    { id: 'melon-a', name: 'Melon Pot A', icon: 'melon' },
    { id: 'tomato-b', name: 'Tomato Pot B', icon: 'tomato' },
    { id: 'strawberry-3', name: 'Strawberry #03', icon: 'strawberry' },
    { id: 'grape-1', name: 'Grape Vine', icon: 'grape' },
    { id: 'greenhouse', name: 'Greenhouse', icon: 'other' },
  ];

  useEffect(() => {
    if (!isOpen) {
      // Reset state when modal closes
      setStep('intro');
      setIsScanning(false);
      setDetectedDevice(null);
      setDeviceName('');
      setSelectedPot('');
      setConnectionProgress(0);

      // Stop scanner if running - check scanner state first
      if (scannerRef.current) {
        try {
          const scannerState = scannerRef.current.getState();
          // Only stop if scanner is actively scanning (state 2) or paused (state 3)
          if (scannerState === 2 || scannerState === 3) {
            scannerRef.current.stop().catch(() => {});
          }
        } catch {
          // Scanner might not have getState, ignore errors
        }
        scannerRef.current = null;
      }
    }
  }, [isOpen]);

  const startScanning = async () => {
    setStep('scanning');
    setIsScanning(true);

    try {
      // Dynamic import to avoid SSR issues
      const { Html5Qrcode } = await import('html5-qrcode');

      if (!videoRef.current) return;

      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          // QR code detected
          handleQRCodeScanned(decodedText);
          scanner.stop().catch(() => {});
        },
        () => {
          // QR code not detected (ignore)
        }
      );
    } catch (error) {
      console.error('Scanner error:', error);
      toast.error('ไม่สามารถเปิดกล้องได้', {
        description: 'กรุณาอนุญาตการเข้าถึงกล้อง',
      });
      setStep('intro');
      setIsScanning(false);
    }
  };

  const handleQRCodeScanned = (data: string) => {
    setIsScanning(false);

    // Parse QR code data (expected format: JSON with device info)
    try {
      // Simulate parsing device data
      // In real implementation, parse the actual QR data
      const mockDevice: DetectedDevice = {
        id: `dev-${Date.now()}`,
        name: 'New Sensor',
        type: data.includes('pump') ? 'Actuator' : 'Sensor',
        macAddress: `A4:C1:38:${Math.random().toString(16).substr(2, 2).toUpperCase()}:${Math.random().toString(16).substr(2, 2).toUpperCase()}:${Math.random().toString(16).substr(2, 2).toUpperCase()}`,
        firmware: 'v2.1.4',
      };

      setDetectedDevice(mockDevice);
      setDeviceName(mockDevice.name);
      startConnection();
    } catch {
      toast.error('QR Code ไม่ถูกต้อง');
      setStep('intro');
    }
  };

  const startConnection = () => {
    setStep('connecting');
    setConnectionProgress(0);

    // Simulate connection progress
    const interval = setInterval(() => {
      setConnectionProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setStep('configure'), 500);
          return 100;
        }
        return prev + 10;
      });
    }, 300);
  };

  const handleComplete = () => {
    if (!detectedDevice) return;

    const newDevice = {
      ...detectedDevice,
      name: deviceName || detectedDevice.name,
      potName: availablePots.find(p => p.id === selectedPot)?.name || 'Unassigned',
      status: 'online' as const,
      battery: 100,
      signal: 5,
      lastSeen: 'Now',
    };

    onDeviceAdded?.(newDevice);
    setStep('success');

    toast.success('เพิ่มอุปกรณ์สำเร็จ!', {
      description: `${newDevice.name} พร้อมใช้งานแล้ว`,
    });
  };

  const handleManualEntry = () => {
    // Simulate manual device detection
    const mockDevice: DetectedDevice = {
      id: `dev-${Date.now()}`,
      name: 'Manual Sensor',
      type: 'Sensor',
      macAddress: `A4:C1:38:${Math.random().toString(16).substr(2, 2).toUpperCase()}:${Math.random().toString(16).substr(2, 2).toUpperCase()}:${Math.random().toString(16).substr(2, 2).toUpperCase()}`,
      firmware: 'v2.1.4',
    };

    setDetectedDevice(mockDevice);
    setDeviceName(mockDevice.name);
    startConnection();
  };

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'Actuator': return Zap;
      case 'Hub': return Radio;
      default: return Droplets;
    }
  };

  if (!isOpen) return null;

  const DeviceIcon = detectedDevice ? getDeviceIcon(detectedDevice.type) : Smartphone;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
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
          <div>
            <h2 className="text-lg font-bold text-foreground">เพิ่มอุปกรณ์ใหม่</h2>
            <p className="text-sm text-muted-foreground">
              {step === 'intro' && 'สแกน QR Code บนอุปกรณ์'}
              {step === 'scanning' && 'กำลังค้นหา QR Code...'}
              {step === 'connecting' && 'กำลังเชื่อมต่อ...'}
              {step === 'configure' && 'ตั้งค่าอุปกรณ์'}
              {step === 'success' && 'เสร็จสมบูรณ์!'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* Step: Intro */}
          {step === 'intro' && (
            <div className="space-y-6 animate-fade-in">
              {/* QR Illustration */}
              <div className="flex flex-col items-center py-8">
                <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4">
                  <QrCode className="w-16 h-16 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground text-center">
                  สแกน QR Code
                </h3>
                <p className="text-sm text-muted-foreground text-center mt-2 max-w-xs">
                  หา QR Code ที่อยู่บนตัวอุปกรณ์ Sensor หรือ Hub แล้วสแกนเพื่อจับคู่
                </p>
              </div>

              {/* Instructions */}
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-muted/50">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">1</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">เปิดอุปกรณ์</p>
                    <p className="text-xs text-muted-foreground">กดปุ่ม Power บนอุปกรณ์ค้าง 3 วินาที</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-muted/50">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">2</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">รอไฟกระพริบ</p>
                    <p className="text-xs text-muted-foreground">เมื่อไฟสีฟ้ากระพริบ อุปกรณ์พร้อมจับคู่</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-muted/50">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">3</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">สแกน QR Code</p>
                    <p className="text-xs text-muted-foreground">เล็งกล้องไปที่ QR Code บนตัวอุปกรณ์</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-3 pt-4">
                <button
                  onClick={startScanning}
                  className="w-full btn-gradient flex items-center justify-center gap-2"
                >
                  <Camera className="w-5 h-5" />
                  เปิดกล้องสแกน QR
                </button>

                <button
                  onClick={handleManualEntry}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-muted text-foreground font-medium hover:bg-muted/80 transition-colors"
                >
                  <Wifi className="w-5 h-5" />
                  ค้นหาอุปกรณ์อัตโนมัติ
                </button>
              </div>
            </div>
          )}

          {/* Step: Scanning */}
          {step === 'scanning' && (
            <div className="space-y-4 animate-fade-in">
              {/* Camera View */}
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-black">
                <div id="qr-reader" ref={videoRef} className="w-full h-full" />

                {/* Scanning Overlay */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-64 h-64 border-2 border-white/50 rounded-2xl relative">
                    {/* Corner accents */}
                    <div className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-lg" />
                    <div className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-lg" />
                    <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-lg" />
                    <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-lg" />

                    {/* Scanning line */}
                    <div className="absolute inset-x-4 top-0 h-0.5 bg-primary animate-pulse"
                         style={{ animation: 'scan 2s ease-in-out infinite' }} />
                  </div>
                </div>

                {/* Loading indicator */}
                {isScanning && (
                  <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/70 text-white text-sm">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      กำลังสแกน...
                    </div>
                  </div>
                )}
              </div>

              <p className="text-sm text-muted-foreground text-center">
                วาง QR Code ให้อยู่ในกรอบ
              </p>

              <button
                onClick={() => {
                  if (scannerRef.current) {
                    try {
                      const scannerState = scannerRef.current.getState();
                      if (scannerState === 2 || scannerState === 3) {
                        scannerRef.current.stop().catch(() => {});
                      }
                    } catch {
                      // Ignore errors
                    }
                    scannerRef.current = null;
                  }
                  setStep('intro');
                  setIsScanning(false);
                }}
                className="w-full px-4 py-3 rounded-xl bg-muted text-foreground font-medium hover:bg-muted/80 transition-colors"
              >
                ยกเลิก
              </button>
            </div>
          )}

          {/* Step: Connecting */}
          {step === 'connecting' && (
            <div className="space-y-6 animate-fade-in py-8">
              <div className="flex flex-col items-center">
                <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 animate-pulse">
                  <Wifi className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">กำลังเชื่อมต่อ</h3>
                <p className="text-sm text-muted-foreground text-center mt-1">
                  {detectedDevice?.name}
                </p>
              </div>

              {/* Progress */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">ความคืบหน้า</span>
                  <span className="text-primary font-medium">{connectionProgress}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-300"
                    style={{ width: `${connectionProgress}%` }}
                  />
                </div>
              </div>

              {/* Connection steps */}
              <div className="space-y-2">
                {[
                  { label: 'ค้นหาอุปกรณ์', done: connectionProgress >= 25 },
                  { label: 'ยืนยันตัวตน', done: connectionProgress >= 50 },
                  { label: 'ซิงค์ข้อมูล', done: connectionProgress >= 75 },
                  { label: 'เสร็จสมบูรณ์', done: connectionProgress >= 100 },
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      item.done ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
                    }`}>
                      {item.done ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <span className="text-xs">{index + 1}</span>
                      )}
                    </div>
                    <span className={`text-sm ${item.done ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step: Configure */}
          {step === 'configure' && detectedDevice && (
            <div className="space-y-6 animate-fade-in">
              {/* Device Info */}
              <div className="flex items-center gap-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <DeviceIcon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">{detectedDevice.type}</p>
                  <p className="text-xs text-muted-foreground font-mono">{detectedDevice.macAddress}</p>
                </div>
                <div className="ml-auto">
                  <span className="flex items-center gap-1 text-xs text-primary">
                    <Wifi className="w-3 h-3" /> เชื่อมต่อแล้ว
                  </span>
                </div>
              </div>

              {/* Device Name */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">ตั้งชื่ออุปกรณ์</label>
                <input
                  type="text"
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  placeholder="เช่น Moisture Sensor A"
                  className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 text-foreground"
                />
              </div>

              {/* Assign to Pot */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">เชื่อมต่อกับกระถาง</label>
                <div className="space-y-2">
                  {availablePots.map((pot) => (
                    <button
                      key={pot.id}
                      onClick={() => setSelectedPot(pot.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${
                        selectedPot === pot.id
                          ? 'border-primary bg-primary/5'
                          : 'border-border bg-card hover:bg-muted/50'
                      }`}
                    >
                      <span className="text-2xl">{pot.icon}</span>
                      <span className="flex-1 text-left font-medium text-foreground">{pot.name}</span>
                      {selectedPot === pot.id && (
                        <Check className="w-5 h-5 text-primary" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step: Success */}
          {step === 'success' && (
            <div className="space-y-6 animate-fade-in py-8">
              <div className="flex flex-col items-center">
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Check className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-foreground">เพิ่มอุปกรณ์สำเร็จ!</h3>
                <p className="text-sm text-muted-foreground text-center mt-2">
                  {deviceName} พร้อมใช้งานแล้ว
                </p>
              </div>

              {detectedDevice && (
                <div className="premium-card p-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <DeviceIcon className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">{deviceName}</p>
                      <p className="text-xs text-muted-foreground">
                        {selectedPot ? availablePots.find(p => p.id === selectedPot)?.name : 'ยังไม่ได้เชื่อมต่อกระถาง'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-primary">
                      <Wifi className="w-4 h-4" />
                      <span className="text-xs font-medium">Online</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {step === 'configure' && (
          <div className="p-5 border-t border-border">
            <button
              onClick={handleComplete}
              disabled={!deviceName.trim()}
              className="w-full btn-gradient flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Check className="w-5 h-5" />
              บันทึกและเสร็จสิ้น
            </button>
          </div>
        )}

        {step === 'success' && (
          <div className="p-5 border-t border-border">
            <button
              onClick={onClose}
              className="w-full btn-gradient flex items-center justify-center gap-2"
            >
              เสร็จสิ้น
            </button>
          </div>
        )}
      </div>

      {/* Custom styles for scanner animation */}
      <style>{`
        @keyframes scan {
          0%, 100% { top: 0; }
          50% { top: calc(100% - 2px); }
        }
      `}</style>
    </div>
  );
};

export default AddDeviceModal;
