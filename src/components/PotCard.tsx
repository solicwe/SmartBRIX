import { ChevronRight } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import CropMark from '@/components/CropMark';

interface Pot {
  id: string;
  name: string;
  type: string;
  status: 'healthy' | 'stressed' | 'harvest';
  moisture: number;
  moistureHistory: number[];
  icon: string;
}

interface PotCardProps {
  pot: Pot;
  onClick?: () => void;
  delay?: number;
}

const PotCard = ({ pot, onClick, delay = 0 }: PotCardProps) => {
  const getStatusBadge = () => {
    switch (pot.status) {
      case 'healthy':
        return <span className="status-badge healthy">Healthy</span>;
      case 'stressed':
        return <span className="status-badge stressed">Stressed</span>;
      case 'harvest':
        return <span className="status-badge harvest">Harvest Ready</span>;
    }
  };

  const getLineColor = () => {
    switch (pot.status) {
      case 'healthy':
        return 'hsl(145, 100%, 39%)';
      case 'stressed':
        return 'hsl(24, 100%, 50%)';
      case 'harvest':
        return 'hsl(45, 100%, 51%)';
    }
  };

  const sparklineData = pot.moistureHistory.map((value, i) => ({ value, index: i }));

  return (
    <button
      onClick={onClick}
      className="w-full premium-card p-4 cursor-pointer animate-fade-in hover:shadow-soft-lg transition-all active:scale-[0.98] text-left"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      <div className="flex items-center gap-3">
        {/* Icon */}
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/10 flex items-center justify-center text-2xl flex-shrink-0">
          <CropMark crop={pot.icon} size="md" />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-foreground truncate">{pot.name}</h3>
            {getStatusBadge()}
          </div>
          <p className="text-xs text-muted-foreground">{pot.type}</p>
        </div>

        {/* Sparkline */}
        <div className="sparkline-container flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparklineData}>
              <Line
                type="monotone"
                dataKey="value"
                stroke={getLineColor()}
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Arrow */}
        <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
      </div>
    </button>
  );
};

export default PotCard;
