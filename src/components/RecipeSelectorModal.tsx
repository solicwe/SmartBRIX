import { useState } from 'react';
import { X, Check, Sparkles, ShoppingBag, User, Star } from 'lucide-react';
import { toast } from 'sonner';

interface Recipe {
  id: string;
  emoji: string;
  title: string;
  description: string;
  targetBrix: string;
  author?: string;
  rating?: number;
  price?: number;
}

const marketRecipes: Recipe[] = [
  {
    id: 'sweet',
    emoji: 'tomato',
    title: 'Super Sweet',
    description: 'น้ำน้อย แสงมาก เพิ่มความหวานสูงสุด',
    targetBrix: '18',
    author: 'FarmTech Pro',
    rating: 4.8,
    price: 49,
  },
  {
    id: 'growth',
    emoji: 'other',
    title: 'Rapid Growth',
    description: 'น้ำมาก สภาพเหมาะสมสำหรับเติบโตเร็ว',
    targetBrix: '12',
    author: 'GreenThumb',
    rating: 4.5,
    price: 29,
  },
  {
    id: 'balanced',
    emoji: '',
    title: 'Balanced Mode',
    description: 'สมดุลระหว่างการเติบโตและความหวาน',
    targetBrix: '15',
    author: 'AgroMaster',
    rating: 4.6,
    price: 39,
  },
];

const myRecipes: Recipe[] = [
  {
    id: 'my-melon',
    emoji: 'melon',
    title: 'My Melon Special',
    description: 'วงจร Stress แบบกำหนดเองสำหรับความหวานสูงสุด',
    targetBrix: '20',
  },
  {
    id: 'my-tomato',
    emoji: 'tomato',
    title: 'Cherry Boost',
    description: 'เหมาะสำหรับมะเขือเทศเชอร์รี่ผลผลิตสูง',
    targetBrix: '16',
  },
];

interface RecipeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  potName: string;
  currentRecipe?: string;
}

const RecipeSelectorModal = ({ isOpen, onClose, potName, currentRecipe = 'sweet' }: RecipeSelectorModalProps) => {
  const [selectedRecipe, setSelectedRecipe] = useState(currentRecipe);
  const [activeTab, setActiveTab] = useState<'market' | 'my'>('market');

  if (!isOpen) return null;

  const recipes = activeTab === 'market' ? marketRecipes : myRecipes;

  const handleApply = () => {
    const allRecipes = [...marketRecipes, ...myRecipes];
    const recipe = allRecipes.find(r => r.id === selectedRecipe);
    toast.success(`ใช้สูตรแล้ว!`, {
      description: `สูตร ${recipe?.title} กำลังทำงานสำหรับ ${potName}`,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up p-5 pb-8 max-h-[80vh] flex flex-col">
        {/* Handle */}
        <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-4" />

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-foreground">เปลี่ยนสูตร</h2>
            <p className="text-sm text-muted-foreground">{potName}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab('market')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'market'
                ? 'bg-primary text-primary-foreground shadow-soft-md'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            Market
          </button>
          <button
            onClick={() => setActiveTab('my')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'my'
                ? 'bg-accent text-accent-foreground shadow-soft-md'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            <User className="w-4 h-4" />
            สูตรของฉัน
          </button>
        </div>

        {/* Recipe Options */}
        <div className="space-y-3 mb-4 overflow-y-auto flex-1">
          {recipes.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">ยังไม่มีสูตร</p>
              <p className="text-sm text-muted-foreground/70 mt-1">ไปที่ Recipe Studio เพื่อสร้างสูตร</p>
            </div>
          ) : (
            recipes.map((recipe) => (
              <button
                key={recipe.id}
                onClick={() => setSelectedRecipe(recipe.id)}
                className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                  selectedRecipe === recipe.id
                    ? 'border-primary bg-primary/5 shadow-soft-md'
                    : 'border-border bg-card hover:border-primary/30'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-3xl">{recipe.emoji}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-foreground">{recipe.title}</h3>
                      {selectedRecipe === recipe.id && (
                        <Check className="w-4 h-4 text-primary" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{recipe.description}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-accent" />
                        <span className="text-xs text-accent font-medium">Target: {recipe.targetBrix} Brix</span>
                      </div>
                      {recipe.author && (
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                          <span className="text-xs text-muted-foreground">{recipe.rating}</span>
                        </div>
                      )}
                    </div>
                    {recipe.author && (
                      <p className="text-xs text-muted-foreground/70 mt-1">by {recipe.author}</p>
                    )}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Apply Button */}
        <button
          onClick={handleApply}
          disabled={recipes.length === 0}
          className="w-full btn-gradient flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Check className="w-5 h-5" />
          ใช้สูตรนี้
        </button>
      </div>
    </div>
  );
};

export default RecipeSelectorModal;
