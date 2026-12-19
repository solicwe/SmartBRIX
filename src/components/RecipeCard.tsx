import CropMark from '@/components/CropMark';

interface RecipeCardProps {
  emoji: string;
  title: string;
  description: string;
  targetBrix?: string;
  isSelected?: boolean;
  onClick?: () => void;
  delay?: number;
}

const RecipeCard = ({
  emoji,
  title,
  description,
  targetBrix,
  isSelected = false,
  onClick,
  delay = 0
}: RecipeCardProps) => {
  return (
    <div
      className={`recipe-card min-w-[280px] opacity-0 animate-fade-in ${isSelected ? 'selected' : ''}`}
      onClick={onClick}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="relative z-10 flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-center gap-3">
          <CropMark crop={emoji} size="md" />
          <div className="flex-1">
            <h3 className={`font-semibold ${isSelected ? 'text-primary' : 'text-foreground'}`}>
              {title}
            </h3>
            {targetBrix && (
              <span className="text-xs text-primary font-mono">
                Target: {targetBrix} Brix
              </span>
            )}
          </div>
          {isSelected && (
            <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
              <svg className="w-4 h-4 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          )}
        </div>

        {/* Description */}
        <p className="text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>

        {/* Visual indicator */}
        <div className={`h-1 rounded-full ${isSelected ? 'bg-primary' : 'bg-muted'}`}>
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isSelected
                ? 'bg-gradient-to-r from-primary to-primary/50 w-full'
                : 'bg-muted-foreground/30 w-0'
            }`}
          />
        </div>
      </div>
    </div>
  );
};

export default RecipeCard;
