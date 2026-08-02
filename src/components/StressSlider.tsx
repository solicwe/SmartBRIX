import * as SliderPrimitive from '@radix-ui/react-slider';

interface StressSliderProps {
  label: string;
  value: number[];
  onChange: (value: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  showLabels?: boolean;
  leftLabel?: string;
  rightLabel?: string;
}

const StressSlider = ({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  showLabels = true,
  leftLabel = 'Low',
  rightLabel = 'High',
}: StressSliderProps) => {
  const percentage = ((value[0] - min) / (max - min)) * 100;

  // Interpolate color from green to orange based on value
  const getThumbColor = () => {
    if (percentage < 50) {
      return 'bg-primary';
    } else if (percentage < 75) {
      return 'bg-yellow-500';
    }
    return 'bg-alert';
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <span className="text-sm font-mono text-muted-foreground">{value[0]}%</span>
      </div>

      <SliderPrimitive.Root
        className="relative flex items-center select-none touch-none w-full h-6"
        value={value}
        onValueChange={onChange}
        max={max}
        min={min}
        step={step}
      >
        <SliderPrimitive.Track className="relative grow rounded-full h-2 bg-muted overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              width: `${percentage}%`,
              background: `linear-gradient(90deg, hsl(var(--primary)) 0%, hsl(var(--alert)) 100%)`,
            }}
          />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          className={`block w-5 h-5 rounded-full shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors ${getThumbColor()}`}
          style={{
            boxShadow: percentage > 50
              ? '0 0 12px hsl(var(--alert))'
              : '0 0 12px hsl(var(--primary))'
          }}
        />
      </SliderPrimitive.Root>

      {showLabels && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{leftLabel}</span>
          <span>{rightLabel}</span>
        </div>
      )}
    </div>
  );
};

export default StressSlider;
