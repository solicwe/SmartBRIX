import { useState } from 'react';
import { ChevronLeft, Droplets, RefreshCw, Sprout, Clock, TrendingUp, Zap, Calendar, Target } from 'lucide-react';
import BrixCard from '@/components/BrixCard';
import RecipeSelectorModal from '@/components/RecipeSelectorModal';
import QuickControlPanel from '@/components/QuickControlPanel';
import StressMonitorGauge from '@/components/StressMonitorGauge';
import DynamicRecipeAlert from '@/components/DynamicRecipeAlert';
import { toast } from 'sonner';
import CropMark from '@/components/CropMark';
import AssistantPanel from '@/components/AssistantPanel';
import { useFarm } from '@/hooks/useFarm';
import { addLog, applyRecipe, devicesFor, recipeById, summarize } from '@/lib/backend/farm';
import { sendIotCommand } from '@/lib/iot';

interface PotDetailScreenProps {
  potId: string;
  onBack: () => void;
}

const daysSince = (iso: string) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86400000));

const PotDetailScreen = ({ potId, onBack }: PotDetailScreenProps) => {
  const { farm, update } = useFarm();
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const summary = summarize(farm, potId);

  if (!summary) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 px-5 py-24 text-center">
        <p className="text-lg font-semibold text-foreground">ไม่พบกระถางนี้</p>
        <p className="text-sm text-muted-foreground">อาจถูกลบไปแล้ว หรือ QR Code ไม่ใช่ของฟาร์มนี้</p>
        <button onClick={onBack} className="btn-gradient px-6">กลับ</button>
      </div>
    );
  }

  const { pot, brix: latest, grade, daysToTarget: days, ready } = summary;
  const recipe = recipeById(pot.recipeId);
  const devices = devicesFor(farm, pot.id);
  const age = daysSince(pot.plantedAt);
  const brixNote = latest === null
    ? 'ยังไม่มีค่า Brix วัดด้วย Refractometer แล้วบันทึกที่หน้า บันทึก Brix'
    : ready
      ? `ถึงเป้า ${pot.targetBrix}° แล้ว เก็บเกี่ยวได้ ที่เกรด ${grade}`
      : days === null
        ? `ค่า Brix ยังไม่เพิ่มขึ้น ลองเปลี่ยนเป็นสูตรเร่งหวานเพื่อลดน้ำ`
        : `ตามแนวโน้มค่าที่บันทึก อีกประมาณ ${days} วันจะถึงเป้า ${pot.targetBrix}° คาดเกรดตอนนี้ ${grade}`;

  const handleWater = async () => {
    try {
      const res = await sendIotCommand('water_all', pot.id);
      update((f) => addLog(f, `รดน้ำ ${pot.name}`));
      toast.success('ส่งคำสั่งรดน้ำแล้ว', {
        description: res.simulated ? `โหมดจำลอง ยังไม่ได้ต่อกล่องควบคุมของ ${pot.name}` : `เปิดปั๊มสำหรับ ${pot.name}`,
      });
    } catch {
      toast.error('ส่งคำสั่งไม่สำเร็จ', { description: 'ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่' });
    }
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
        <span className={`status-badge ${ready ? 'harvest' : pot.status}`}>
          {ready ? 'พร้อมเก็บ' : pot.status === 'stressed' ? 'Stress' : 'แข็งแรง'}
        </span>
      </header>

      {/* Manual device controls */}
      <section className="px-5 py-3">
        <QuickControlPanel potName={pot.name} deviceId={pot.id} />
        <p className="text-xs text-muted-foreground mt-2">
          สูตรตอนนี้: {recipe.name} · อุปกรณ์ที่ผูกไว้ {devices.length} ตัว
          {devices.some((d) => !d.online) && ' · มีอุปกรณ์ออฟไลน์'}
        </p>
      </section>

      {/* Text and voice commands */}
      <section className="px-5 py-3">
        <AssistantPanel scopePotId={pot.id} compact />
      </section>

      {/* Dynamic Recipe Alert (shows when weather conditions require adjustment) */}
      <section className="px-5 py-3">
        <DynamicRecipeAlert
          temperature={pot.temperature}
          humidity={pot.humidity}
        />
      </section>

      {/* Real-Time Stress Monitoring Gauge */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">การติดตาม Stress</h2>
        <StressMonitorGauge
          moisture={pot.moisture}
          temperature={pot.temperature}
          humidity={pot.humidity}
          light={pot.light}
          estimatedBrix={latest ?? 0}
          targetBrix={pot.targetBrix}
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
                  <p className="text-xs text-muted-foreground">{age} วันก่อน • เริ่มปลูก</p>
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
                  <p className="text-xs text-muted-foreground">อายุ {age} วัน • สูตร {recipe.name}</p>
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
                  <p className="text-xs text-muted-foreground">ล่าสุด {latest === null ? 'ยังไม่มีค่า' : `${latest}° Brix`} • เป้า {pot.targetBrix}°</p>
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
                  <p className="text-xs text-muted-foreground">{ready ? 'ถึงเป้าแล้ว' : days === null ? 'ยังคาดการณ์ไม่ได้' : `อีก ~${days} วัน`}{grade ? ` • คาดการณ์เกรด ${grade}` : ''}</p>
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
          currentBrix={latest ?? 0}
          targetBrix={pot.targetBrix}
          note={brixNote}
          harvestDays={days ?? 0}
          grade={grade ?? '-'}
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
        potId={pot.id}
        currentRecipe={pot.recipeId}
        onApply={(recipeId) => update((f) => applyRecipe(f, pot.id, recipeId))}
      />
    </div>
  );
};

export default PotDetailScreen;
