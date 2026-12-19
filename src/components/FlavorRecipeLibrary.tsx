import { useState } from 'react';
import { X, Check, Zap, Droplets, Wind, ThermometerSun, Sparkles, Play, Settings2 } from 'lucide-react';
import { toast } from 'sonner';
import CropMark from '@/components/CropMark';

export interface FlavorProfile {
  id: string;
  name: string;
  emoji: string;
  description: string;
  targetBrix: number;
  wateringCycle: string;
  mistingCycle: string;
  fanSpeed: string;
  stressLevel: number;
  duration: string;
  tags: string[];
}

const flavorProfiles: FlavorProfile[] = [
  {
    id: 'sweet-juicy',
    name: 'หวานฉ่ำ',
    emoji: '',
    description: 'ควบคุมน้ำน้อย สร้าง Stress ให้พืชสะสมความหวาน',
    targetBrix: 16,
    wateringCycle: 'ทุก 4 ชม.',
    mistingCycle: 'ปิด',
    fanSpeed: '50%',
    stressLevel: 75,
    duration: '14 วัน',
    tags: ['Brix สูง', 'น้ำน้อย'],
  },
  {
    id: 'crispy-fresh',
    name: 'กรอบสด',
    emoji: 'cucumber',
    description: 'น้ำมาก รักษาความชื้น เนื้อกรอบ',
    targetBrix: 10,
    wateringCycle: 'ทุก 2 ชม.',
    mistingCycle: 'ทุก 30 นาที',
    fanSpeed: '30%',
    stressLevel: 20,
    duration: '7 วัน',
    tags: ['เนื้อกรอบ', 'ชุ่มชื้น'],
  },
  {
    id: 'fast-grow',
    name: 'เร่งโต',
    emoji: '',
    description: 'เพิ่มน้ำและอากาศถ่ายเท เติบโตรวดเร็ว',
    targetBrix: 8,
    wateringCycle: 'ทุก 1.5 ชม.',
    mistingCycle: 'ทุก 45 นาที',
    fanSpeed: '70%',
    stressLevel: 10,
    duration: '21 วัน',
    tags: ['โตเร็ว', 'ใบใหญ่'],
  },
  {
    id: 'balance',
    name: 'สมดุล',
    emoji: '',
    description: 'สมดุลระหว่างความหวานและการเจริญเติบโต',
    targetBrix: 12,
    wateringCycle: 'ทุก 3 ชม.',
    mistingCycle: 'ทุก 1 ชม.',
    fanSpeed: '40%',
    stressLevel: 45,
    duration: '10 วัน',
    tags: ['สมดุล', 'แนะนำ'],
  },
  {
    id: 'survival',
    name: 'ประคองชีพ',
    emoji: '',
    description: 'รักษาชีวิตพืชในสภาพอากาศวิกฤต',
    targetBrix: 6,
    wateringCycle: 'ทุก 1 ชม.',
    mistingCycle: 'ทุก 20 นาที',
    fanSpeed: '100%',
    stressLevel: 5,
    duration: 'จนกว่าปกติ',
    tags: ['ฉุกเฉิน', 'ร้อนจัด'],
  },
  {
    id: 'premium-sweet',
    name: 'หวานพรีเมียม',
    emoji: '',
    description: 'สูตรพิเศษสำหรับเมลอนระดับส่งออก',
    targetBrix: 18,
    wateringCycle: 'ทุก 6 ชม.',
    mistingCycle: 'ปิด',
    fanSpeed: '40%',
    stressLevel: 85,
    duration: '21 วัน',
    tags: ['ส่งออก', 'Premium'],
  },
];

interface FlavorRecipeLibraryProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (profile: FlavorProfile) => void;
}

const FlavorRecipeLibrary = ({ isOpen, onClose, onApply }: FlavorRecipeLibraryProps) => {
  const [selectedProfile, setSelectedProfile] = useState<FlavorProfile | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  if (!isOpen) return null;

  const handleApply = () => {
    if (selectedProfile) {
      onApply(selectedProfile);
      toast.success(`ใช้สูตร "${selectedProfile.name}" แล้ว!`, {
        description: 'ระบบ IoT กำลังปรับค่าตามสูตรที่เลือก',
      });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up max-h-[85vh] overflow-hidden flex flex-col">
        {/* Handle */}
        <div className="sticky top-0 bg-card pt-3 pb-2 z-10 px-5">
          <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-3" />
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground">คลังสูตรรสชาติ</h2>
              <p className="text-sm text-muted-foreground">เลือกโปรไฟล์เพื่อปรับ IoT อัตโนมัติ</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-3">
          {/* Profile Grid */}
          <div className="grid grid-cols-2 gap-3">
            {flavorProfiles.map((profile) => (
              <button
                key={profile.id}
                onClick={() => {
                  setSelectedProfile(profile);
                  setShowDetails(true);
                }}
                className={`p-4 rounded-2xl border-2 transition-all text-left ${
                  selectedProfile?.id === profile.id
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-card hover:border-primary/50'
                }`}
              >
                <CropMark crop={profile.emoji} size="md" className="mb-2" />
                <p className="font-semibold text-foreground text-sm">{profile.name}</p>
                <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{profile.description}</p>

                <div className="flex flex-wrap gap-1 mt-2">
                  {profile.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-1.5 py-0.5 bg-primary/10 text-primary text-[10px] rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>

          {/* Selected Profile Details */}
          {selectedProfile && showDetails && (
            <div className="mt-4 premium-card p-4 animate-fade-in">
              <div className="flex items-center gap-3 mb-4">
                <CropMark crop={selectedProfile.emoji} size="lg" />
                <div>
                  <h3 className="font-bold text-foreground">{selectedProfile.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedProfile.description}</p>
                </div>
              </div>

              {/* IoT Settings Preview */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Settings2 className="w-4 h-4 text-primary" />
                  ค่าที่จะปรับ IoT
                </h4>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 rounded-xl bg-primary/5">
                    <div className="flex items-center gap-2 mb-1">
                      <Droplets className="w-4 h-4 text-primary" />
                      <span className="text-xs text-muted-foreground">รอบรดน้ำ</span>
                    </div>
                    <p className="font-semibold text-foreground">{selectedProfile.wateringCycle}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-accent/5">
                    <div className="flex items-center gap-2 mb-1">
                      <ThermometerSun className="w-4 h-4 text-accent" />
                      <span className="text-xs text-muted-foreground">พ่นหมอก</span>
                    </div>
                    <p className="font-semibold text-foreground">{selectedProfile.mistingCycle}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-harvest/5">
                    <div className="flex items-center gap-2 mb-1">
                      <Wind className="w-4 h-4 text-harvest" />
                      <span className="text-xs text-muted-foreground">พัดลม</span>
                    </div>
                    <p className="font-semibold text-foreground">{selectedProfile.fanSpeed}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-alert/5">
                    <div className="flex items-center gap-2 mb-1">
                      <Zap className="w-4 h-4 text-alert" />
                      <span className="text-xs text-muted-foreground">Stress Level</span>
                    </div>
                    <p className="font-semibold text-foreground">{selectedProfile.stressLevel}%</p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-muted/50">
                  <div>
                    <p className="text-sm text-muted-foreground">เป้าหมาย Brix</p>
                    <p className="font-bold text-primary text-lg">{selectedProfile.targetBrix}°</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">ระยะเวลา</p>
                    <p className="font-semibold text-foreground">{selectedProfile.duration}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Apply Button */}
        <div className="sticky bottom-0 bg-card p-5 border-t border-border">
          <button
            onClick={handleApply}
            disabled={!selectedProfile}
            className={`w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
              selectedProfile
                ? 'btn-gradient'
                : 'bg-muted text-muted-foreground cursor-not-allowed'
            }`}
          >
            <Play className="w-5 h-5" />
            {selectedProfile ? `ใช้สูตร "${selectedProfile.name}"` : 'เลือกสูตรเพื่อดำเนินการ'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FlavorRecipeLibrary;
