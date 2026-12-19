import { Star, Zap } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useState } from 'react';
import CropMark from '@/components/CropMark';

interface Recipe {
  id: string;
  name: string;
  description: string;
  price: number;
  rating: number;
  reviews: number;
  emoji: string;
  isPopular?: boolean;
}

interface RecipeMarketCardProps {
  recipe: Recipe;
  delay?: number;
  onClick: () => void;
}

const RecipeMarketCard = ({ recipe, delay = 0, onClick }: RecipeMarketCardProps) => {
  const [autoApply, setAutoApply] = useState(false);

  const handleAutoApplyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <button
      onClick={onClick}
      className="recipe-card opacity-0 animate-fade-in overflow-hidden text-left w-full hover:shadow-soft-lg transition-all active:scale-[0.98]"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Image placeholder with gradient */}
      <div className="recipe-image relative flex items-center justify-center">
        <CropMark crop={recipe.emoji} size="lg" />
        {recipe.isPopular && (
          <div className="absolute top-2 right-2 px-2 py-1 rounded-full bg-alert text-white text-xs font-semibold flex items-center gap-1">
            <Zap className="w-3 h-3" />
            Popular
          </div>
        )}
      </div>

      <div className="p-4">
        {/* Title & Price */}
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-foreground leading-tight">{recipe.name}</h3>
          <span className="text-lg font-bold text-primary">฿{recipe.price}</span>
        </div>

        {/* Description */}
        <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
          {recipe.description}
        </p>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-3">
          <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          <span className="text-sm font-medium text-foreground">{recipe.rating}</span>
          <span className="text-xs text-muted-foreground">({recipe.reviews} reviews)</span>
        </div>

        {/* Auto-Apply Toggle */}
        <div
          className="flex items-center justify-between p-2 rounded-lg bg-muted/50"
          onClick={handleAutoApplyClick}
        >
          <span className="text-xs font-medium text-foreground">Auto-Apply</span>
          <Switch
            checked={autoApply}
            onCheckedChange={setAutoApply}
            className="scale-75"
          />
        </div>
      </div>
    </button>
  );
};

export default RecipeMarketCard;
