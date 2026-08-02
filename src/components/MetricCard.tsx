import { useState } from 'react';
import { Droplets, Sun, Thermometer, CloudRain, Lightbulb, ChevronRight } from 'lucide-react';
import { ReactNode } from 'react';
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, Area, AreaChart } from 'recharts';

interface MetricCardProps {
  type: 'moisture' | 'light' | 'temperature' | 'humidity';
  value: number;
  unit: string;
  trend?: 'up' | 'down' | 'stable';
  delay?: number;
  historyData?: number[];
  insight?: string;
}

// Generate mock daily data
const generateDailyData = (baseValue: number, variance: number) => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return days.map((day, i) => ({
    day,
    value: Math.max(0, baseValue + Math.floor((Math.random() - 0.5) * variance * 2)),
  }));
};

const MetricCard = ({ type, value, unit, trend, delay = 0, historyData, insight }: MetricCardProps) => {
  const [showDetail, setShowDetail] = useState(false);

  const config: Record<string, {
    icon: ReactNode;
    label: string;
    color: string;
    bgColor: string;
    chartColor: string;
    variance: number;
    defaultInsight: string;
  }> = {
    moisture: {
      icon: <Droplets className="w-5 h-5" />,
      label: 'Soil Moisture',
      color: 'text-blue-500',
      bgColor: 'bg-blue-50',
      chartColor: '#3b82f6',
      variance: 15,
      defaultInsight: 'Moisture levels are being maintained for optimal stress induction. Consider reducing by 5% for sweeter fruit.',
    },
    light: {
      icon: <Sun className="w-5 h-5" />,
      label: 'Light Intensity',
      color: 'text-amber-500',
      bgColor: 'bg-amber-50',
      chartColor: '#f59e0b',
      variance: 2000,
      defaultInsight: 'Light exposure is excellent. Peak hours between 10AM-2PM are maximizing photosynthesis.',
    },
    temperature: {
      icon: <Thermometer className="w-5 h-5" />,
      label: 'Temperature',
      color: 'text-rose-500',
      bgColor: 'bg-rose-50',
      chartColor: '#f43f5e',
      variance: 5,
      defaultInsight: 'Temperature is within optimal range. Consider ventilation if it exceeds 35°C.',
    },
    humidity: {
      icon: <CloudRain className="w-5 h-5" />,
      label: 'Humidity',
      color: 'text-cyan-500',
      bgColor: 'bg-cyan-50',
      chartColor: '#06b6d4',
      variance: 10,
      defaultInsight: 'Humidity levels are stable. Good for preventing fungal diseases while maintaining plant health.',
    },
  };

  const { icon, label, color, bgColor, chartColor, variance, defaultInsight } = config[type];
  const dailyData = generateDailyData(value, variance);

  const trendIcon = trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→';
  const trendColor = trend === 'up' ? 'text-primary' : trend === 'down' ? 'text-alert' : 'text-muted-foreground';

  return (
    <>
      <button
        onClick={() => setShowDetail(true)}
        className="metric-card animate-fade-in text-left w-full hover:shadow-soft-lg transition-all active:scale-[0.98]"
        style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
      >
        <div className="flex items-center justify-between">
          <div className={`p-2 rounded-lg ${bgColor} ${color}`}>
            {icon}
          </div>
          <div className="flex items-center gap-1">
            {trend && (
              <span className={`text-sm font-medium ${trendColor}`}>{trendIcon}</span>
            )}
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </div>
        </div>

        {/* Mini Chart */}
        <div className="h-10 mt-2 -mx-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyData}>
              <defs>
                <linearGradient id={`gradient-${type}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartColor} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={chartColor} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="value"
                stroke={chartColor}
                strokeWidth={2}
                fill={`url(#gradient-${type})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-1">
          <p className="text-2xl font-bold text-foreground">
            {value.toLocaleString()}
            <span className="text-sm font-normal text-muted-foreground ml-1">{unit}</span>
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
        </div>
      </button>

      {/* Detail Modal */}
      {showDetail && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
            onClick={() => setShowDetail(false)}
          />
          <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up p-5 pb-8">
            <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-4" />

            {/* Header */}
            <div className="flex items-center gap-3 mb-5">
              <div className={`p-3 rounded-xl ${bgColor} ${color}`}>
                {icon}
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-bold text-foreground">{label}</h2>
                <p className="text-sm text-muted-foreground">7-day history</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-foreground">{value}{unit}</p>
                <span className={`text-sm font-medium ${trendColor}`}>
                  {trend === 'up' ? '↑ Rising' : trend === 'down' ? '↓ Falling' : '→ Stable'}
                </span>
              </div>
            </div>

            {/* Full Chart */}
            <div className="h-48 mb-5">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyData}>
                  <defs>
                    <linearGradient id={`gradient-full-${type}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={chartColor} stopOpacity={0.4}/>
                      <stop offset="95%" stopColor={chartColor} stopOpacity={0.05}/>
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#9ca3af' }}
                  />
                  <YAxis
                    hide
                    domain={['dataMin - 10', 'dataMax + 10']}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                    formatter={(value: number) => [`${value}${unit}`, label]}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={chartColor}
                    strokeWidth={3}
                    fill={`url(#gradient-full-${type})`}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* What this number means */}
            <div className="premium-card p-4 bg-accent/5 border border-accent/20">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-accent/10">
                  <Lightbulb className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-1">ข้อสังเกต</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {insight || defaultInsight}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MetricCard;
