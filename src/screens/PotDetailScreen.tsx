import { useState } from 'react';
import { ChevronLeft, Droplets, RefreshCw, Sprout, Clock, TrendingUp, Zap, Calendar, Target } from 'lucide-react';
import BrixCard from '@/components/BrixCard';
import RecipeSelectorModal from '@/components/RecipeSelectorModal';
import QuickControlPanel from '@/components/QuickControlPanel';
import StressMonitorGauge from '@/components/StressMonitorGauge';
import DynamicRecipeAlert from '@/components/DynamicRecipeAlert';
import { toast } from 'sonner';
import CropMark from '@/components/CropMark';

interface PotDetailScreenProps {
  potId: string;
  onBack: () => void;
}

interface PotData {
  name: string;
  type: string;
  status: 'healthy' | 'stressed';
  icon: string;
  metrics: { moisture: number; light: number; temperature: number; humidity: number };
  brix: { current: number; target: number; harvestDays: number; grade: string };
}

// Demo data with fixed values, swap this out once devices report real readings
const getPotData = (id: string) => {
  const potDataMap: Record<string, PotData> = {
    'melon-a': {
      name: 'Melon Pot A',
      type: 'Cantaloupe',
      status: 'stressed',
      icon: 'melon',
      metrics: { moisture: 25, light: 12500, temperature: 36, humidity: 55 },
      brix: { current: 14.5, target: 18, harvestDays: 5, grade: 'A' },
    },
    'tomato-b': {
      name: 'Tomato Pot B',
      type: 'Cherry Tomato',
      status: 'healthy',
      icon: 'tomato',
      metrics: { moisture: 45, light: 11000, temperature: 28, humidity: 60 },
      brix: { current: 8.2, target: 12, harvestDays: 12, grade: 'B' },
    },
    'strawberry-3': {
      name: 'Strawberry #03',
      type: 'Sweet Strawberry',
      status: 'healthy',
      icon: 'strawberry',
      metrics: { moisture: 55, light: 9500, temperature: 24, humidity: 65 },
      brix: { current: 10.5, target: 14, harvestDays: 8, grade: 'A' },
    },
    'grape-1': {
      name: 'Grape Vine',
      type: 'Wine Grape',
      status: 'stressed',
      icon: 'grape',
      metrics: { moisture: 18, light: 14000, temperature: 38, humidity: 45 },
      brix: { current: 20.2, target: 24, harvestDays: 3, grade: 'A+' },
    },
  };

  const baseData = potDataMap[id] || {
    name: `Pot ${id}`,
    type: 'Unknown',
    status: 'healthy',
    icon: 'other',
    metrics: { moisture: 40, light: 10000, temperature: 28, humidity: 55 },
    brix: { current: 10, target: 15, harvestDays: 10, grade: 'B' },
  };

  return {
    id,
    ...baseData,
    brix: {
      ...baseData.brix,
      note: 'ระดับ Stress ปัจจุบันเหมาะกับการสะสมน้ำตาล รักษาความชื้นให้ต่ำไว้เพื่อดัน Brix ให้ถึงเป้า เหลืออีก ' + baseData.brix.harvestDays + ' วันก็เก็บเกี่ยวได้ ที่ความหวานเกรด ' + baseData.brix.grade,
    }
  };
};

const PotDetailScreen = ({ potId, onBack }: PotDetailScreenProps) => {
  const pot = getPotData(potId);
  const [showRecipeModal, setShowRecipeModal] = useState(false);

  const handleWater = () => {
    toast.success('เริ่มรดน้ำแล้ว', {
      description: `เปิดปั๊มสำหรับ ${pot.name}`,
    });
  };

  const handleChangeRecipe = () => {
    setShowRecipeModal(true);
  };

  return (
    <div className="flex flex-col pb-24">
      {/* Header */}
      <header className="flex items-center gap-3 px-5 py-4">
        <button
          onClick={onBack}
          className="p-2 rounded-xl bg-card shadow-soft-md hover:shadow-soft-lg transition-shadow"
        >
          <ChevronLeft className="w-5 h-5 text-foreground" />
        </button>
        <div className="flex items-center gap-3 flex-1">
          <CropMark crop={pot.icon} size="md" />
          <div>
            <h1 className="text-lg font-bold text-foreground">{pot.name}</h1>
            <p className="text-xs text-muted-foreground">{pot.type}</p>
          </div>
        </div>
        <span className={`status-badge ${pot.status}`}>
          {pot.status === 'stressed' ? 'Stress' : 'แข็งแรง'}
        </span>
      </header>

      {/* Manual device controls */}
      <section className="px-5 py-3">
        <QuickControlPanel potName={pot.name} deviceId={pot.id} />
      </section>

      {/* Dynamic Recipe Alert (shows when weather conditions require adjustment) */}
      <section className="px-5 py-3">
        <DynamicRecipeAlert
          temperature={pot.metrics.temperature}
          humidity={pot.metrics.humidity}
        />
      </section>

      {/* Real-Time Stress Monitoring Gauge */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">การติดตาม Stress</h2>
        <StressMonitorGauge
          moisture={pot.metrics.moisture}
          temperature={pot.metrics.temperature}
          humidity={pot.metrics.humidity}
          light={pot.metrics.light}
          estimatedBrix={pot.brix.current}
          targetBrix={pot.brix.target}
        />
      </section>

      {/* Growth Timeline */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">Timeline การเติบโต</h2>
        <div className="bg-card rounded-2xl p-4 shadow-soft-md">
          <div className="relative">
            {/* Timeline items */}
            <div className="space-y-0">
              {/* Item 1 - Planted */}
              <div className="flex items-start gap-4 relative">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center z-10 ring-2 ring-card">
                    <Sprout className="w-4 h-4 text-primary" />
                  </div>
                  <div className="w-0.5 h-8 bg-gradient-to-b from-primary to-accent" />
                </div>
                <div className="flex-1 pb-4">
                  <p className="text-sm font-semibold text-foreground">ปลูกแล้ว</p>
                  <p className="text-xs text-muted-foreground">21 วันก่อน • ระยะต้นกล้าเสร็จสิ้น</p>
                </div>
              </div>

              {/* Item 2 - Vegetative Growth */}
              <div className="flex items-start gap-4 relative">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center z-10 ring-2 ring-card">
                    <TrendingUp className="w-4 h-4 text-accent" />
                  </div>
                  <div className="w-0.5 h-8 bg-gradient-to-b from-accent to-stress" />
                </div>
                <div className="flex-1 pb-4">
                  <p className="text-sm font-semibold text-foreground">ระยะเติบโต</p>
                  <p className="text-xs text-muted-foreground">14 วันก่อน • ใบพัฒนาสมบูรณ์</p>
                </div>
              </div>

              {/* Item 3 - Stress Phase */}
              <div className="flex items-start gap-4 relative">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-stress/20 flex items-center justify-center z-10 ring-2 ring-card">
                    <Zap className="w-4 h-4 text-stress" />
                  </div>
                  <div className="w-0.5 h-8 bg-gradient-to-b from-stress to-muted" />
                </div>
                <div className="flex-1 pb-4">
                  <p className="text-sm font-semibold text-foreground">เริ่มระยะ Stress</p>
                  <p className="text-xs text-muted-foreground">5 วันก่อน • กำลังเพิ่มประสิทธิภาพ Brix</p>
                </div>
              </div>

              {/* Item 4 - Harvest (no line after) */}
              <div className="flex items-start gap-4 relative">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center z-10 ring-2 ring-card border-2 border-dashed border-muted-foreground/30">
                    <Target className="w-4 h-4 text-muted-foreground" />
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-muted-foreground">พร้อมเก็บเกี่ยว</p>
                  <p className="text-xs text-muted-foreground">อีก ~{pot.brix.harvestDays} วัน • คาดการณ์เกรด {pot.brix.grade}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Care Schedule */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">ตารางดูแลวันนี้</h2>
        <div className="space-y-2">
          <div className="bg-card rounded-xl p-3 shadow-soft-md flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <Droplets className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground">พ่นละอองน้ำเบาๆ</p>
              <p className="text-xs text-muted-foreground">กำหนดเวลา 18:00 น.</p>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>อีก 2 ชม.</span>
            </div>
          </div>

          <div className="bg-card rounded-xl p-3 shadow-soft-md flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground">ตรวจสอบธาตุอาหาร</p>
              <p className="text-xs text-muted-foreground">พรุ่งนี้ 08:00 น.</p>
            </div>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">กำลังจะถึง</span>
          </div>

          <div className="bg-card rounded-xl p-3 shadow-soft-md flex items-center gap-3 opacity-60">
            <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
              <RefreshCw className="w-5 h-5 text-accent" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground">ปรับเทียบเซ็นเซอร์</p>
              <p className="text-xs text-muted-foreground">เสร็จแล้ววันนี้ 10:00 น.</p>
            </div>
            <span className="text-xs text-primary bg-primary/10 px-2 py-1 rounded-full">เสร็จแล้ว</span>
          </div>
        </div>
      </section>

      {/* Brix is measured by hand and typed into the app */}
      <section className="px-5 py-3">
        <div className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
         <span>Brix วัดด้วย Refractometer แล้วบันทึกลงแอป</span>
        </div>
        <BrixCard
          currentBrix={pot.brix.current}
          targetBrix={pot.brix.target}
          note={pot.brix.note}
          harvestDays={pot.brix.harvestDays}
          grade={pot.brix.grade}
          delay={200}
        />
      </section>

      {/* Action Buttons */}
      <section className="px-5 py-3">
        <div className="flex gap-3">
          <button
            onClick={handleWater}
            className="flex-1 btn-gradient flex items-center justify-center gap-2"
          >
            <Droplets className="w-5 h-5" />
            รดน้ำเลย
          </button>
          <button
            onClick={handleChangeRecipe}
            className="flex-1 btn-gradient accent flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-5 h-5" />
            เปลี่ยนสูตร
          </button>
        </div>
      </section>

      {/* Recipe Modal */}
      <RecipeSelectorModal
        isOpen={showRecipeModal}
        onClose={() => setShowRecipeModal(false)}
        potName={pot.name}
      />
    </div>
  );
};

export default PotDetailScreen;
