import { useState } from 'react';
import { ChevronRight, ChevronLeft, Check, Scan, Wifi, Leaf, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import CropMark from '@/components/CropMark';

interface OnboardingWizardProps {
  isOpen: boolean;
  onComplete: (data: { farmName: string; selectedDevice: string; selectedCrop: string }) => void;
  onClose: () => void;
}

const crops = [
  { id: 'melon', name: 'เมลอน', emoji: 'melon', description: 'หวานฉ่ำ พรีเมียม' },
  { id: 'tomato', name: 'มะเขือเทศ', emoji: 'tomato', description: 'ผลแดงสด กรอบอร่อย' },
  { id: 'strawberry', name: 'สตรอเบอร์รี่', emoji: 'strawberry', description: 'หอมหวาน รสเข้ม' },
  { id: 'grape', name: 'องุ่น', emoji: 'grape', description: 'คุณภาพ Wine-Grade' },
  { id: 'watermelon', name: 'แตงโม', emoji: 'watermelon', description: 'ผลใหญ่ เนื้อแดง' },
  { id: 'pepper', name: 'พริกหวาน', emoji: 'pepper', description: 'สีสด รสหวาน' },
];

const OnboardingWizard = ({ isOpen, onComplete, onClose }: OnboardingWizardProps) => {
  const [step, setStep] = useState(1);
  const [farmName, setFarmName] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [deviceFound, setDeviceFound] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('');

  if (!isOpen) return null;

  const handleScan = () => {
    setIsScanning(true);
    // Simulate scanning
    setTimeout(() => {
      setIsScanning(false);
      setDeviceFound(true);
      setSelectedDevice('I-24 Hub #001');
      toast.success('พบอุปกรณ์ I-24 Hub!');
    }, 2500);
  };

  const handleComplete = () => {
    onComplete({ farmName, selectedDevice, selectedCrop });
    toast.success('ยินดีต้อนรับสู่ Smart Farm!', {
      description: `${farmName} พร้อมใช้งานแล้ว`,
    });
  };

  const canProceed = () => {
    if (step === 1) return farmName.trim().length > 0;
    if (step === 2) return deviceFound;
    if (step === 3) return selectedCrop !== '';
    return false;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-muted">
        <div
          className="h-full bg-primary transition-all duration-500"
          style={{ width: `${(step / 3) * 100}%` }}
        />
      </div>

      <div className="w-full max-w-md px-6 py-8">
        {/* Step 1: Farm Name */}
        {step === 1 && (
          <div className="animate-fade-in space-y-6">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-foreground mb-2">ตั้งชื่อฟาร์มของคุณ</h1>
              <p className="text-muted-foreground">เริ่มต้นสร้าง Smart Farm ส่วนตัว</p>
            </div>

            <div className="space-y-2">
              <input
                type="text"
                placeholder="เช่น สวนลุงสมชาย, ฟาร์มเมลอนทอง..."
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className="w-full px-4 py-4 rounded-2xl bg-card border-2 border-border focus:border-primary focus:outline-none text-center text-lg font-medium transition-colors"
                autoFocus
              />
              <p className="text-xs text-muted-foreground text-center">
                ชื่อนี้จะแสดงบนหน้าจอหลักและทุกรายงาน
              </p>
            </div>
          </div>
        )}

        {/* Step 2: Device Scanning */}
        {step === 2 && (
          <div className="animate-fade-in space-y-6">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-foreground mb-2">เชื่อมต่ออุปกรณ์ I-24</h1>
              <p className="text-muted-foreground">สแกนหา Hub ควบคุมเซนเซอร์</p>
            </div>

            <div className="premium-card p-6 text-center">
              {!isScanning && !deviceFound && (
                <button
                  onClick={handleScan}
                  className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 hover:bg-primary/20 transition-colors active:scale-95"
                >
                  <Scan className="w-10 h-10 text-primary" />
                </button>
              )}

              {isScanning && (
                <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Wifi className="w-10 h-10 text-primary animate-pulse" />
                </div>
              )}

              {deviceFound && (
                <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                  <Check className="w-10 h-10 text-primary" />
                </div>
              )}

              <p className="text-foreground font-medium">
                {isScanning && 'กำลังค้นหาอุปกรณ์...'}
                {!isScanning && !deviceFound && 'แตะเพื่อเริ่มสแกน'}
                {deviceFound && (
                  <span className="text-primary">
                    พบ: {selectedDevice}
                  </span>
                )}
              </p>

              {deviceFound && (
                <div className="mt-4 p-3 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">สถานะ:</span>
                    <span className="text-primary font-medium flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      ออนไลน์
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm mt-2">
                    <span className="text-muted-foreground">เซนเซอร์เชื่อมต่อ:</span>
                    <span className="text-foreground font-medium">4 ตัว</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 3: Crop Selection */}
        {step === 3 && (
          <div className="animate-fade-in space-y-6">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-foreground mb-2">เลือกพืชที่จะปลูก</h1>
              <p className="text-muted-foreground">เลือกพืชหลักสำหรับฟาร์มของคุณ</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {crops.map((crop) => (
                <button
                  key={crop.id}
                  onClick={() => setSelectedCrop(crop.id)}
                  className={`p-4 rounded-2xl border-2 transition-all text-left ${
                    selectedCrop === crop.id
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-card hover:border-primary/50'
                  }`}
                >
                  <CropMark crop={crop.emoji} size="md" className="mb-2" />
                  <p className="font-semibold text-foreground">{crop.name}</p>
                  <p className="text-xs text-muted-foreground">{crop.description}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
              ย้อนกลับ
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-muted-foreground hover:text-foreground transition-colors"
            >
              ข้าม
            </button>
          )}

          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={!canProceed()}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                canProceed()
                  ? 'btn-gradient'
                  : 'bg-muted text-muted-foreground cursor-not-allowed'
              }`}
            >
              ถัดไป
              <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={handleComplete}
              disabled={!canProceed()}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                canProceed()
                  ? 'btn-gradient'
                  : 'bg-muted text-muted-foreground cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-5 h-5" />
              เริ่มต้นใช้งาน
            </button>
          )}
        </div>

        {/* Step Indicators */}
        <div className="flex items-center justify-center gap-2 mt-6">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`w-2 h-2 rounded-full transition-colors ${
                s === step ? 'bg-primary w-6' : s < step ? 'bg-primary' : 'bg-muted'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default OnboardingWizard;
