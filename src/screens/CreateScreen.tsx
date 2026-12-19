import { useEffect, useState } from 'react';
import { read, write } from '@/lib/backend/store';
import { useAuth } from '@/hooks/useAuth';
import { Plus, Edit3, Trash2, DollarSign, Eye, Send, ChevronRight, Sparkles } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import CreateRecipeModal from '@/components/CreateRecipeModal';
import CropMark from '@/components/CropMark';

interface MyRecipe {
  id: string;
  name: string;
  emoji: string;
  description: string;
  price: number;
  isPublished: boolean;
  sales: number;
  views: number;
  rating: number;
  createdAt: string;
  stressLevel: number;
  moistureTarget: number;
  targetBrix: number;
}

const initialRecipes: MyRecipe[] = [
  {
    id: '1',
    name: 'Ultra Sweet Honeydew',
    emoji: 'melon',
    description: 'สูตรลับสำหรับความหวานสูงสุดในเมลอน Honeydew',
    price: 49,
    isPublished: true,
    sales: 42,
    views: 156,
    rating: 4.9,
    createdAt: '2 สัปดาห์ก่อน',
    stressLevel: 70,
    moistureTarget: 35,
    targetBrix: 18,
  },
  {
    id: '2',
    name: 'Quick Harvest Tomato',
    emoji: 'tomato',
    description: 'วงจรการเติบโตที่เหมาะสมสำหรับการเก็บเกี่ยวมะเขือเทศเร็วขึ้น',
    price: 29,
    isPublished: false,
    sales: 0,
    views: 0,
    rating: 0,
    createdAt: '3 วันก่อน',
    stressLevel: 30,
    moistureTarget: 55,
    targetBrix: 12,
  },
];

const CreateScreen = () => {
  const { user } = useAuth();
  const storeKey = `recipes.${user?.id ?? 'guest'}`;
  // My recipes are saved per account, so a new or edited recipe survives a reload.
  const [recipes, setRecipes] = useState<MyRecipe[]>(() => read(storeKey, initialRecipes));
  useEffect(() => {
    write(storeKey, recipes);
  }, [storeKey, recipes]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<MyRecipe | null>(null);

  const totalEarnings = recipes.reduce((sum, r) => sum + (r.sales * r.price), 0);
  const totalSales = recipes.reduce((sum, r) => sum + r.sales, 0);

  const handlePublishToggle = (recipeId: string, isPublished: boolean) => {
    setRecipes(recipes.map(r =>
      r.id === recipeId ? { ...r, isPublished } : r
    ));
    toast.success(isPublished ? 'เผยแพร่สูตรแล้ว!' : 'ยกเลิกการเผยแพร่แล้ว', {
      description: isPublished ? 'สูตรของคุณพร้อมขายใน Market แล้ว' : 'นำสูตรออกจาก Market แล้ว',
    });
  };

  const handleDeleteRecipe = (recipeId: string) => {
    setRecipes(recipes.filter(r => r.id !== recipeId));
    toast.success('ลบสูตรแล้ว');
  };

  const handleCreateRecipe = (recipe: Omit<MyRecipe, 'id' | 'sales' | 'views' | 'rating' | 'createdAt'>) => {
    const newRecipe: MyRecipe = {
      ...recipe,
      id: Date.now().toString(),
      sales: 0,
      views: 0,
      rating: 0,
      createdAt: 'เมื่อสักครู่',
    };
    setRecipes([newRecipe, ...recipes]);
    setShowCreateModal(false);
    toast.success('สร้างสูตรแล้ว!', {
      description: recipe.isPublished ? 'สูตรของคุณพร้อมขายใน Market แล้ว!' : 'บันทึกเป็น Draft แล้ว เผยแพร่เมื่อพร้อม',
    });
  };

  const handleEditRecipe = (recipe: MyRecipe) => {
    setEditingRecipe(recipe);
    setShowCreateModal(true);
  };

  const handleUpdateRecipe = (updatedData: Omit<MyRecipe, 'id' | 'sales' | 'views' | 'rating' | 'createdAt'>) => {
    if (!editingRecipe) return;
    setRecipes(recipes.map(r =>
      r.id === editingRecipe.id
        ? { ...r, ...updatedData }
        : r
    ));
    setShowCreateModal(false);
    setEditingRecipe(null);
    toast.success('อัปเดตสูตรแล้ว!');
  };

  return (
    <div className="flex flex-col min-h-screen pb-24">
      {/* Header */}
      <header className="px-5 py-4">
        <h1 className="text-xl font-bold text-foreground">Recipe Studio</h1>
        <p className="text-sm text-muted-foreground">สร้างและขายสูตรการปลูกของคุณ</p>
      </header>

      {/* Earnings Overview */}
      <section className="px-5 py-3">
        <div className="premium-card p-5 bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/10">
                <DollarSign className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">รายได้รวม</p>
                <p className="text-2xl font-bold text-foreground">฿{totalEarnings.toLocaleString()}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">ยอดขายรวม</p>
              <p className="text-xl font-bold text-primary">{totalSales}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-2 rounded-lg bg-white/50">
              <p className="text-lg font-bold text-foreground">{recipes.length}</p>
              <p className="text-xs text-muted-foreground">สูตร</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-white/50">
              <p className="text-lg font-bold text-primary">{recipes.filter(r => r.isPublished).length}</p>
              <p className="text-xs text-muted-foreground">เผยแพร่แล้ว</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-white/50">
              <p className="text-lg font-bold text-accent">{recipes.reduce((sum, r) => sum + r.views, 0)}</p>
              <p className="text-xs text-muted-foreground">ยอดเข้าชม</p>
            </div>
          </div>
        </div>
      </section>

      {/* Create New Button */}
      <section className="px-5 py-2">
        <button
          onClick={() => {
            setEditingRecipe(null);
            setShowCreateModal(true);
          }}
          className="w-full btn-gradient flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          สร้างสูตรใหม่
        </button>
      </section>

      {/* My Recipes List */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">สูตรของฉัน</h2>

        {recipes.length === 0 ? (
          <div className="premium-card p-8 text-center">
            <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="font-medium text-foreground mb-1">ยังไม่มีสูตร</p>
            <p className="text-sm text-muted-foreground">สร้างสูตรแรกของคุณเพื่อเริ่มขาย!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recipes.map((recipe, index) => (
              <div
                key={recipe.id}
                className="premium-card p-4 animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start gap-3">
                  {/* Emoji */}
                  <CropMark crop={recipe.emoji} size="lg" className="flex-shrink-0" />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-foreground truncate">{recipe.name}</h3>
                      {recipe.isPublished ? (
                        <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium">Live</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-xs font-medium">Draft</span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1 mb-2">{recipe.description}</p>

                    {/* Stats Row */}
                    <div className="flex items-center gap-4 text-xs">
                      <span className="font-bold text-primary">฿{recipe.price}</span>
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Eye className="w-3 h-3" /> {recipe.views}
                      </span>
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Send className="w-3 h-3" /> {recipe.sales} ขาย
                      </span>
                      {recipe.rating > 0 && (
                        <span className="text-amber-500">{recipe.rating}</span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col items-end gap-2">
                    <Switch
                      checked={recipe.isPublished}
                      onCheckedChange={(checked) => handlePublishToggle(recipe.id, checked)}
                    />
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleEditRecipe(recipe)}
                        className="p-2 rounded-lg hover:bg-muted transition-colors"
                      >
                        <Edit3 className="w-4 h-4 text-muted-foreground" />
                      </button>
                      <button
                        onClick={() => handleDeleteRecipe(recipe.id)}
                        className="p-2 rounded-lg hover:bg-destructive/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Tips Section */}
      <section className="px-5 py-3">
        <div className="premium-card p-4 bg-accent/5 border border-accent/20">
          <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent" />
            เคล็ดลับสู่ความสำเร็จ
          </h3>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>• เพิ่มรายละเอียดวิธีการของคุณ</li>
            <li>• ตั้งราคาที่แข่งขันได้ (29-99 บาท ขายดีที่สุด)</li>
            <li>• ระบุค่า Target Brix ที่ชัดเจน</li>
            <li>• ตอบคำถามผู้ซื้ออย่างรวดเร็ว</li>
          </ul>
        </div>
      </section>

      {/* Create/Edit Recipe Modal */}
      <CreateRecipeModal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setEditingRecipe(null);
        }}
        onSave={editingRecipe ? handleUpdateRecipe : handleCreateRecipe}
        editRecipe={editingRecipe}
      />
    </div>
  );
};

export default CreateScreen;
