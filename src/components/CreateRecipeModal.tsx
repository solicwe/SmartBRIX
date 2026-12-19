import { useState, useEffect } from 'react';
import { X, Sparkles, Check } from 'lucide-react';
import { PRICE_MAX, PRICE_MIN } from '@/lib/backend/market';
import { Switch } from '@/components/ui/switch';
import CropMark from '@/components/CropMark';
import { CROPS } from '@/lib/crops';

interface Recipe {
  name: string;
  emoji: string;
  description: string;
  price: number;
  isPublished: boolean;
  stressLevel: number;
  moistureTarget: number;
  targetBrix: number;
}

interface CreateRecipeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (recipe: Recipe) => void;
  editRecipe?: Recipe | null;
}

const emojiOptions = CROPS.map((c) => c.id);

const CreateRecipeModal = ({ isOpen, onClose, onSave, editRecipe }: CreateRecipeModalProps) => {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('melon');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(49);
  const [isPublished, setIsPublished] = useState(false);
  const [stressLevel, setStressLevel] = useState(50);
  const [moistureTarget, setMoistureTarget] = useState(40);
  const [targetBrix, setTargetBrix] = useState(15);

  useEffect(() => {
    if (editRecipe) {
      setName(editRecipe.name);
      setEmoji(editRecipe.emoji);
      setDescription(editRecipe.description);
      setPrice(editRecipe.price);
      setIsPublished(editRecipe.isPublished);
      setStressLevel(editRecipe.stressLevel || 50);
      setMoistureTarget(editRecipe.moistureTarget || 40);
      setTargetBrix(editRecipe.targetBrix || 15);
    } else {
      // Reset form for new recipe
      setName('');
      setEmoji('melon');
      setDescription('');
      setPrice(49);
      setIsPublished(false);
      setStressLevel(50);
      setMoistureTarget(40);
      setTargetBrix(15);
    }
  }, [editRecipe, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!name.trim() || !description.trim()) return;

    onSave({
      name: name.trim(),
      emoji,
      description: description.trim(),
      price,
      isPublished,
      stressLevel,
      moistureTarget,
      targetBrix,
    });
  };

  const isValid = name.trim().length > 0 && description.trim().length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up max-h-[90vh] overflow-y-auto">
        {/* Handle */}
        <div className="sticky top-0 bg-card pt-3 pb-2 z-10">
          <div className="w-12 h-1.5 bg-muted rounded-full mx-auto" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-4">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              {editRecipe ? 'แก้ไขสูตร' : 'สร้างสูตร'}
            </h2>
            <p className="text-sm text-muted-foreground">ออกแบบสูตรการปลูกของคุณ</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="px-5 pb-8 space-y-5">
          {/* Emoji Selector */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">เลือกไอคอน</label>
            <div className="flex gap-2 flex-wrap">
              {emojiOptions.map((e) => (
                <button
                  key={e}
                  onClick={() => setEmoji(e)}
                  aria-label={e}
                  className={`w-12 h-12 rounded-xl text-2xl flex items-center justify-center transition-all ${
                    emoji === e
                      ? 'bg-primary/20 border-2 border-primary scale-110'
                      : 'bg-muted hover:bg-muted/80'
                  }`}
                >
                  <CropMark crop={e} size="md" />
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">ชื่อสูตร *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="เช่น Ultra Sweet Honeydew"
              maxLength={50}
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">รายละเอียด *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="อธิบายวิธีการและความพิเศษของสูตรนี้..."
              maxLength={200}
              rows={3}
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
            />
            <p className="text-xs text-muted-foreground mt-1">{description.length}/200 ตัวอักษร</p>
          </div>

          {/* Recipe Parameters */}
          <div className="premium-card p-4 space-y-4">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent" />
              พารามิเตอร์สูตร
            </h3>

            {/* Target Brix */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-foreground">Target Brix</label>
                <span className="text-sm font-bold text-accent">{targetBrix}°</span>
              </div>
              <input
                type="range"
                value={targetBrix}
                onChange={(e) => setTargetBrix(Number(e.target.value))}
                min={8}
                max={22}
                className="w-full accent-accent"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>8° ต่ำ</span>
                <span>22° สูง</span>
              </div>
            </div>

            {/* Stress Level */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-foreground">Stress Level</label>
                <span className={`text-sm font-bold ${stressLevel > 60 ? 'text-alert' : 'text-primary'}`}>
                  {stressLevel}%
                </span>
              </div>
              <input
                type="range"
                value={stressLevel}
                onChange={(e) => setStressLevel(Number(e.target.value))}
                min={0}
                max={100}
                className="w-full"
                style={{
                  accentColor: stressLevel > 60 ? 'hsl(24, 100%, 50%)' : 'hsl(145, 100%, 39%)'
                }}
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>Growth</span>
                <span>Stress</span>
              </div>
            </div>

            {/* Moisture Target */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-foreground">Moisture Target</label>
                <span className="text-sm font-bold text-blue-500">{moistureTarget}%</span>
              </div>
              <input
                type="range"
                value={moistureTarget}
                onChange={(e) => setMoistureTarget(Number(e.target.value))}
                min={20}
                max={80}
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>20% แห้ง</span>
                <span>80% ชื้น</span>
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">ตั้งราคา</label>
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">฿</span>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(Math.max(PRICE_MIN, Math.min(PRICE_MAX, Number(e.target.value))))}
                  min={PRICE_MIN}
                  max={PRICE_MAX}
                  aria-label="ราคา (บาท)"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="flex gap-2">
                {[29, 49, 99, 149].map((p) => (
                  <button
                    key={p}
                    onClick={() => setPrice(p)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      price === p
                        ? 'bg-primary text-white'
                        : 'bg-muted hover:bg-muted/80 text-foreground'
                    }`}
                  >
                    ฿{p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Publish Toggle */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-primary/5 border border-primary/20">
            <div>
              <span className="font-medium text-foreground">เผยแพร่ไปยัง Market</span>
              <p className="text-xs text-muted-foreground">พร้อมขายทันที</p>
            </div>
            <Switch
              checked={isPublished}
              onCheckedChange={setIsPublished}
            />
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={!isValid}
            className={`w-full btn-gradient flex items-center justify-center gap-2 ${
              !isValid ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <Check className="w-5 h-5" />
            {editRecipe ? 'บันทึกการเปลี่ยนแปลง' : (isPublished ? 'สร้างและเผยแพร่' : 'บันทึกเป็น Draft')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateRecipeModal;
