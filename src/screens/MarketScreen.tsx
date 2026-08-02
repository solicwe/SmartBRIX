import { useState } from 'react';
import { Search, Star, ShoppingCart, Filter, Zap, Heart, ChevronRight, Check } from 'lucide-react';
import RecipeDetailModal from '@/components/RecipeDetailModal';
import CartModal from '@/components/CartModal';
import { toast } from 'sonner';
import { useCart } from '@/hooks/useCart';
import { read, write } from '@/lib/backend/store';
import { useAuth } from '@/hooks/useAuth';
import CropMark from '@/components/CropMark';

interface Recipe {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  crop: string;
  sold: number;
  isPopular?: boolean;
  isNew?: boolean;
  discount?: number;
  seller: string;
  location: string;
}

const recipes: Recipe[] = [
  { id: '1', name: 'สูตรเมลอนหวานจัด Pro', description: 'เพิ่มความหวานด้วยการควบคุมรอบน้ำและ Stress สำหรับเมลอนพรีเมียม', price: 149, originalPrice: 299, rating: 4.9, reviews: 1248, crop: 'melon', sold: 3420, isPopular: true, discount: 50, seller: 'FarmTech Pro', location: 'นครปฐม' },
  { id: '2', name: 'สูตรเร่งโต เก็บเกี่ยวไว', description: 'รอบการเจริญเติบโตที่ปรับมาสำหรับการเก็บเกี่ยวรวดเร็ว', price: 99, rating: 4.6, reviews: 892, crop: 'other', sold: 2156, seller: 'สวนคุณลุง', location: 'ราชบุรี' },
  { id: '3', name: 'มะเขือเทศเชอร์รี่ หวานกรอบ', description: 'สมดุลสำหรับมะเขือเทศเชอร์รี่ที่สมบูรณ์แบบพร้อมความหวาน', price: 129, rating: 4.9, reviews: 2567, crop: 'tomato', sold: 5890, isPopular: true, seller: 'OrchardLab', location: 'เชียงใหม่' },
  { id: '4', name: 'สตรอเบอร์รี่ รสเข้มข้น', description: 'เพิ่มรสชาติสตรอเบอร์รี่ด้วยแสงและรอบน้ำที่เหมาะสม', price: 199, rating: 4.8, reviews: 756, crop: 'strawberry', sold: 1890, isNew: true, seller: 'Berry Master', location: 'เชียงราย' },
  { id: '5', name: 'แตงโม ผลใหญ่ หวานฉ่ำ', description: 'พัฒนาผลขนาดใหญ่พร้อมรักษาระดับความหวาน', price: 159, originalPrice: 199, rating: 4.7, reviews: 1456, crop: 'watermelon', sold: 3210, discount: 20, seller: 'สวนน้ำดี', location: 'ขอนแก่น' },
  { id: '6', name: 'องุ่น Wine-Grade Premium', description: 'สูตรระดับพรีเมียมสำหรับองุ่นคุณภาพสูง', price: 299, rating: 4.9, reviews: 678, crop: 'grape', sold: 890, isPopular: true, seller: 'GrapeKing', location: 'นครราชสีมา' },
];

const categories = [
  { id: 'all', name: 'ทั้งหมด', icon: 'other' },
  { id: 'melon', name: 'เมลอน', icon: 'melon' },
  { id: 'tomato', name: 'มะเขือเทศ', icon: 'tomato' },
  { id: 'berry', name: 'เบอร์รี่', icon: 'strawberry' },
];

const MarketScreen = () => {
  const { user } = useAuth();
  const { items: cart, count, owned, add, setQty, remove } = useCart();
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCart, setShowCart] = useState(false);

  // Favourites are per account and outlive the tab, same as the cart.
  const favouritesKey = `favourites.${user?.id ?? 'anon'}`;
  const [favorites, setFavorites] = useState<string[]>(() => read<string[]>(favouritesKey, []));

  const filteredRecipes = recipes.filter(recipe => {
    const matchesSearch = recipe.name.toLowerCase().includes(searchQuery.toLowerCase());
    if (activeFilter === 'all') return matchesSearch;
    if (activeFilter === 'melon') return matchesSearch && (recipe.crop === 'melon' || recipe.crop === 'watermelon');
    if (activeFilter === 'tomato') return matchesSearch && recipe.crop === 'tomato';
    if (activeFilter === 'berry') return matchesSearch && (recipe.crop === 'strawberry' || recipe.crop === 'grape');
    return matchesSearch;
  });

  const toggleFavorite = (recipeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = favorites.includes(recipeId)
      ? favorites.filter((id) => id !== recipeId)
      : [...favorites, recipeId];
    setFavorites(next);
    write(favouritesKey, next);
    toast.success(favorites.includes(recipeId) ? 'ลบออกจากรายการโปรด' : 'เพิ่มในรายการโปรด');
  };

  const addToCart = (recipe: Recipe, e: React.MouseEvent) => {
    e.stopPropagation();

    if (owned.has(recipe.id)) {
      toast.info('คุณซื้อสูตรนี้ไปแล้ว', { description: 'ดูได้ในประวัติการสั่งซื้อ' });
      return;
    }

    add({ id: recipe.id, name: recipe.name, crop: recipe.crop, price: recipe.price });
    toast.success(`เพิ่ม "${recipe.name}" ลงตะกร้าแล้ว`);
  };

  const removeItem = (id: string) => {
    remove(id);
    toast.success('ลบออกจากตะกร้าแล้ว');
  };

  const formatNumber = (num: number) => num >= 1000 ? `${(num / 1000).toFixed(1)}k` : num.toString();

  return (
    <div className="flex flex-col min-h-screen pb-24 bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-gradient-to-r from-primary to-accent px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="ค้นหาสูตรปลูก..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white text-foreground placeholder:text-muted-foreground focus:outline-none shadow-sm"
            />
          </div>
          <button onClick={() => setShowCart(true)} className="relative p-2 rounded-lg bg-white/20 text-white">
            <ShoppingCart className="w-5 h-5" />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-alert text-white text-xs flex items-center justify-center font-bold">
                {count}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Category Chips */}
      <div className="px-4 py-3 flex gap-2 overflow-x-auto hide-scrollbar">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveFilter(cat.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeFilter === cat.id ? 'bg-primary text-primary-foreground shadow-md' : 'bg-card border border-border text-foreground hover:bg-muted'
            }`}
          >
            <span>{cat.name}</span>
          </button>
        ))}
      </div>

      {/* Recipe Grid */}
      <section className="px-3 py-1">
        <div className="grid grid-cols-2 gap-2">
          {filteredRecipes.map((recipe, index) => (
            // Not a <button> because the favourite and cart buttons sit inside it
            <div
              key={recipe.id}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedRecipe(recipe)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedRecipe(recipe);
                }
              }}
              className="bg-card rounded-xl overflow-hidden shadow-soft-sm hover:shadow-soft-md transition-all text-left animate-fade-in border border-border/50 cursor-pointer"
              style={{ animationDelay: `${index * 30}ms` }}
            >
              <div className="relative aspect-square bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                <CropMark crop={recipe.crop} size="lg" />
                <div className="absolute top-2 left-2 flex flex-col gap-1">
                  {recipe.discount && <span className="px-1.5 py-0.5 bg-alert text-white text-[10px] font-bold rounded">-{recipe.discount}%</span>}
                  {recipe.isPopular && <span className="px-1.5 py-0.5 bg-accent text-white text-[10px] font-bold rounded flex items-center gap-0.5"><Zap className="w-2.5 h-2.5" /> ขายดี</span>}
                </div>
                <button onClick={(e) => toggleFavorite(recipe.id, e)} className="absolute top-2 right-2 p-1.5 rounded-full bg-white/80 hover:bg-white transition-colors">
                  <Heart className={`w-4 h-4 ${favorites.includes(recipe.id) ? 'fill-alert text-alert' : 'text-muted-foreground'}`} />
                </button>
                <button
                  onClick={(e) => addToCart(recipe, e)}
                  aria-label={owned.has(recipe.id) ? 'ซื้อแล้ว' : 'เพิ่มลงตะกร้า'}
                  className={`absolute bottom-2 right-2 p-2 rounded-full text-white transition-colors ${
                    owned.has(recipe.id) ? 'bg-muted-foreground' : 'bg-primary hover:bg-primary/90'
                  }`}
                >
                  {owned.has(recipe.id) ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
                </button>
              </div>
              <div className="p-2.5">
                <h3 className="font-medium text-foreground text-sm line-clamp-2 leading-tight mb-1.5 min-h-[2.5rem]">{recipe.name}</h3>
                <div className="flex items-baseline gap-1.5 mb-1.5">
                  <span className="text-alert font-bold text-lg">฿{recipe.price}</span>
                  {recipe.originalPrice && <span className="text-xs text-muted-foreground line-through">฿{recipe.originalPrice}</span>}
                </div>
                <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span>{recipe.rating}</span>
                  </div>
                  <span>ขายแล้ว {formatNumber(recipe.sold)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {selectedRecipe && <RecipeDetailModal isOpen={!!selectedRecipe} onClose={() => setSelectedRecipe(null)} recipe={selectedRecipe} />}
      <CartModal
        isOpen={showCart}
        onClose={() => setShowCart(false)}
        items={cart}
        onUpdateQuantity={setQty}
        onRemoveItem={removeItem}
      />
    </div>
  );
};

export default MarketScreen;
