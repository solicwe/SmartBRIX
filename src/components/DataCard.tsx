import { ReactNode } from 'react';

interface DataCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  unit?: string;
  trend?: 'up' | 'down' | 'stable';
  isHighlighted?: boolean;
  delay?: number;
}

const DataCard = ({
  icon,
  label,
  value,
  unit = '',
  trend,
  isHighlighted = false,
  delay = 0
}: DataCardProps) => {
  const trendIcon = trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→';
  const trendColor = trend === 'up' ? 'text-primary' : trend === 'down' ? 'text-alert' : 'text-muted-foreground';

  return (
    <div
      className={`data-card p-4 opacity-0 animate-fade-in ${isHighlighted ? 'ring-1 ring-primary/50 glow-primary' : ''}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="relative z-10 flex flex-col gap-2">
        {/* Header */}
        <div className="flex items-center justify-between">
          <span className="text-2xl">{icon}</span>
          {trend && (
            <span className={`text-xs font-mono ${trendColor}`}>
              {trendIcon}
            </span>
          )}
        </div>

        {/* Value */}
        <div className="flex items-baseline gap-1">
          <span className={`text-2xl font-bold font-mono ${isHighlighted ? 'text-primary' : 'text-foreground'}`}>
            {value}
          </span>
          {unit && (
            <span className="text-sm text-muted-foreground">{unit}</span>
          )}
        </div>

        {/* Label */}
        <span className="text-xs text-muted-foreground uppercase tracking-wider">
          {label}
        </span>
      </div>
    </div>
  );
};

export default DataCard;
