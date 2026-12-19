import { useEffect, useState } from 'react';
import { X, Check, Target, Droplets } from 'lucide-react';
import { toast } from 'sonner';
import { useFarm } from '@/hooks/useFarm';
import { RECIPES, gradeFor, latestBrix, brixSlopePerDay, recordsFor, recipeById } from '@/lib/backend/farm';
import { sendIotCommand } from '@/lib/iot';

interface RecipeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  potName: string;
  currentRecipe?: string;
  potId?: string;
  onApply?: (recipeId: string) => void;
}

const RecipeSelectorModal = ({ isOpen, onClose, potName, currentRecipe = 'balanced', potId, onApply }: RecipeSelectorModalProps) => {
  const { farm } = useFarm();
  const [selected, setSelected] = useState(currentRecipe);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (isOpen) setSelected(currentRecipe);
  }, [isOpen, currentRecipe]);

  if (!isOpen) return null;

  const pot = farm.pots.find((p) => p.id === potId) ?? farm.pots.find((p) => p.name === potName);
  const latest = pot ? latestBrix(farm, pot.id) : null;
  const slope = pot ? brixSlopePerDay(recordsFor(farm, pot.id).slice(-6)) : null;

  // What the pot would look like against each recipe's target, from the
  // readings it already has.
  const forecast = (target: number) => {
    const grade = gradeFor(latest, target);
    if (latest === null) return 'ยังไม่มีค่า Brix ให้คาดการณ์';
    if (latest >= target) return `ถึงเป้าแล้ว เกรด ${grade}`;
    if (!slope || slope <= 0) return `ตอนนี้เกรด ${grade} ค่า Brix ยังไม่เพิ่มขึ้น`;
    return `ตอนนี้เกรด ${grade} คาดถึงเป้าในอีก ~${Math.ceil((target - latest) / slope)} วัน`;
  };

  const handleApply = async () => {
    const recipe = recipeById(selected);
    onApply?.(recipe.id);
    setSending(true);
    try {
      const res = await sendIotCommand('apply_recipe', pot?.id ?? 'all', {
        name: recipe.name,
        emoji: '',
        targetBrix: recipe.targetBrix,
        wateringFrequency: recipe.wateringPerDay,
        mistingFrequency: recipe.mistingPerDay,
      });
      toast.success(`ใช้สูตร ${recipe.name} กับ ${potName} แล้ว`, {
        description: res.simulated ? 'บันทึกแล้ว กล่องควบคุมยังไม่ได้ต่อ (โหมดจำลอง)' : 'ส่งค่าไปที่กล่องควบคุมแล้ว',
      });
    } catch {
      toast.warning(`บันทึกสูตร ${recipe.name} แล้ว`, { description: 'แต่ส่งไปที่กล่องควบคุมไม่สำเร็จ ลองใหม่เมื่อมีอินเทอร์เน็ต' });
    } finally {
      setSending(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up p-5 pb-8 max-h-[85vh] flex flex-col">
        <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-4" />

        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-foreground">เปลี่ยนสูตร</h2>
            <p className="text-sm text-muted-foreground">
              {potName}{latest !== null && ` · Brix ล่าสุด ${latest}°`}
            </p>
          </div>
          <button onClick={onClose} aria-label="ปิด" className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="space-y-3 mb-4 overflow-y-auto flex-1">
          {RECIPES.map((recipe) => (
            <button
              key={recipe.id}
              onClick={() => setSelected(recipe.id)}
              className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                selected === recipe.id ? 'border-primary bg-primary/5 shadow-soft-md' : 'border-border bg-card hover:border-primary/30'
              }`}
            >
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-foreground">{recipe.name}</h3>
                {currentRecipe === recipe.id && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">ใช้อยู่</span>
                )}
                {selected === recipe.id && <Check className="w-4 h-4 text-primary ml-auto" />}
              </div>
              <p className="text-sm text-muted-foreground mt-1">{recipe.description}</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs">
                <span className="flex items-center gap-1 text-accent font-medium">
                  <Target className="w-3 h-3" /> เป้า {recipe.targetBrix}° Brix
                </span>
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Droplets className="w-3 h-3" /> ดิน {recipe.moistureTarget}% · รดน้ำ {recipe.wateringPerDay} รอบ/วัน
                </span>
              </div>
              <p className="text-xs text-foreground/80 mt-2">{forecast(recipe.targetBrix)}</p>
            </button>
          ))}
        </div>

        <button
          onClick={handleApply}
          disabled={sending}
          className="w-full btn-gradient flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Check className="w-5 h-5" />
          {sending ? 'กำลังส่ง...' : 'ใช้สูตรนี้'}
        </button>
      </div>
    </div>
  );
};

export default RecipeSelectorModal;
