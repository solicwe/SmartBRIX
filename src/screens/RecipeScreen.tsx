import { useState } from 'react';
import Header from '@/components/Header';
import RecipeCard from '@/components/RecipeCard';
import StressSlider from '@/components/StressSlider';
import { Switch } from '@/components/ui/switch';

interface Recipe {
  id: string;
  emoji: string;
  title: string;
  description: string;
  targetBrix: string;
  defaultStress: number;
}

const recipes: Recipe[] = [
  {
    id: 'sweet',
    emoji: 'tomato',
    title: 'Super Sweet',
    description: 'Low water, high light exposure. Induces controlled stress to maximize sugar content.',
    targetBrix: '18',
    defaultStress: 70,
  },
  {
    id: 'growth',
    emoji: 'other',
    title: 'Rapid Growth',
    description: 'High water, optimal conditions. Maximizes biomass and vegetative growth.',
    targetBrix: '12',
    defaultStress: 20,
  },
  {
    id: 'balanced',
    emoji: '',
    title: 'Balanced Mode',
    description: 'Moderate stress levels. Good balance between growth and sweetness.',
    targetBrix: '15',
    defaultStress: 45,
  },
];

const RecipeScreen = () => {
  const [selectedRecipe, setSelectedRecipe] = useState<string>('sweet');
  const [stressLevel, setStressLevel] = useState([70]);
  const [moistureRange, setMoistureRange] = useState([35]);
  const [autoAdjust, setAutoAdjust] = useState(true);

  const handleRecipeSelect = (recipe: Recipe) => {
    setSelectedRecipe(recipe.id);
    setStressLevel([recipe.defaultStress]);
  };

  return (
    <div className="flex flex-col min-h-screen pb-24">
      <Header title="Flavor Recipe" />

      {/* Recipe Carousel */}
      <section className="px-5 py-4">
        <h2 className="text-sm text-muted-foreground uppercase tracking-wider mb-4">
          Select Your Recipe
        </h2>
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-5 px-5 snap-x snap-mandatory">
          {recipes.map((recipe, index) => (
            <div key={recipe.id} className="snap-start">
              <RecipeCard
                emoji={recipe.emoji}
                title={recipe.title}
                description={recipe.description}
                targetBrix={recipe.targetBrix}
                isSelected={selectedRecipe === recipe.id}
                onClick={() => handleRecipeSelect(recipe)}
                delay={index * 100}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Fine Tuning */}
      <section className="px-5 py-4 space-y-6">
        <h2 className="text-sm text-muted-foreground uppercase tracking-wider">
          Fine Tuning
        </h2>

        <div className="glass-card p-5 space-y-6">
          <StressSlider
            label="Stress Level"
            value={stressLevel}
            onChange={setStressLevel}
            leftLabel="Low (Growth)"
            rightLabel="High (Sweet)"
          />

          <StressSlider
            label="Target Moisture"
            value={moistureRange}
            onChange={setMoistureRange}
            min={20}
            max={80}
            leftLabel="Dry (20%)"
            rightLabel="Wet (80%)"
          />
        </div>
      </section>

      {/* Auto adjust toggle */}
      <section className="px-5 py-4">
        <div className="glass-card p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <p className="font-medium text-foreground">ปรับสูตรอัตโนมัติ</p>
              <p className="text-xs text-muted-foreground">
                ปรับรอบน้ำและพ่นหมอกตามสภาพอากาศและระยะการเติบโต
              </p>
            </div>
          </div>
          <Switch
            checked={autoAdjust}
            onCheckedChange={setAutoAdjust}
            className="data-[state=checked]:bg-primary"
          />
        </div>
      </section>

      {/* Apply Button */}
      <section className="px-5 py-4">
        <button className="w-full py-4 rounded-xl font-semibold text-primary-foreground bg-gradient-to-r from-primary to-primary/70 hover:from-primary/90 hover:to-primary/60 transition-all glow-primary">
          Apply Recipe
        </button>
      </section>
    </div>
  );
};

export default RecipeScreen;
