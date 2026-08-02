import { useState, useEffect } from 'react';
import { Activity, Thermometer, Droplets, Sun, Wind, TrendingUp, AlertTriangle, CheckCircle, Zap } from 'lucide-react';

type StressZone = 'safe' | 'optimal' | 'danger';

interface StressMonitorGaugeProps {
  moisture: number;
  temperature: number;
  humidity: number;
  light: number;
  estimatedBrix: number;
  targetBrix: number;
}

const StressMonitorGauge = ({
  moisture,
  temperature,
  humidity,
  light,
  estimatedBrix,
  targetBrix
}: StressMonitorGaugeProps) => {
  const [animatedBrix, setAnimatedBrix] = useState(0);

  // Determine stress zone based on conditions
  const getStressZone = (): StressZone => {
    // Safe zone: balanced conditions, not pushing plant
    if (moisture > 50 && temperature < 32 && humidity > 60) {
      return 'safe';
    }
    // Danger zone: extreme conditions that could harm plant
    if (moisture < 15 || temperature > 40 || humidity < 30) {
      return 'danger';
    }
    // Optimal zone: controlled stress for Brix development
    return 'optimal';
  };

  const stressZone = getStressZone();

  const zoneConfig = {
    safe: {
      label: 'Safe Zone',
      labelTh: 'โซนปลอดภัย',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      borderColor: 'border-primary/30',
      icon: CheckCircle,
      description: 'ต้นพืชอยู่ในสภาพแข็งแรง ไม่มีความเครียด',
      gradient: 'from-primary/20 to-primary/5',
    },
    optimal: {
      label: 'Optimal (Sweet Spot)',
      labelTh: 'โซนเร่งหวาน',
      color: 'text-harvest',
      bgColor: 'bg-harvest/10',
      borderColor: 'border-harvest/30',
      icon: Zap,
      description: 'ระดับเครียดเหมาะสม กำลังเพิ่มความหวาน',
      gradient: 'from-harvest/20 to-harvest/5',
    },
    danger: {
      label: 'Danger Zone',
      labelTh: 'โซนอันตราย',
      color: 'text-destructive',
      bgColor: 'bg-destructive/10',
      borderColor: 'border-destructive/30',
      icon: AlertTriangle,
      description: 'ความเครียดสูงเกินไป อาจเป็นอันตราย!',
      gradient: 'from-destructive/20 to-destructive/5',
    },
  };

  const config = zoneConfig[stressZone];
  const ZoneIcon = config.icon;

  // Animate Brix value on mount
  useEffect(() => {
    const timer = setTimeout(() => setAnimatedBrix(estimatedBrix), 100);
    return () => clearTimeout(timer);
  }, [estimatedBrix]);

  // Calculate stress percentage (0-100)
  const stressPercentage = Math.min(100, Math.max(0,
    ((30 - moisture) / 30 * 40) +
    ((temperature - 25) / 20 * 30) +
    ((60 - humidity) / 60 * 30)
  ));

  return (
    <div className={`premium-card overflow-hidden border ${config.borderColor}`}>
      {/* Header with Zone Status */}
      <div className={`px-4 py-3 bg-gradient-to-r ${config.gradient}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-lg ${config.bgColor} flex items-center justify-center`}>
              <ZoneIcon className={`w-4 h-4 ${config.color}`} />
            </div>
            <div>
              <p className={`text-sm font-bold ${config.color}`}>{config.labelTh}</p>
              <p className="text-xs text-muted-foreground">{config.label}</p>
            </div>
          </div>
          <div className={`status-badge ${stressZone === 'safe' ? 'healthy' : stressZone === 'danger' ? 'stressed' : 'harvest'}`}>
            <Activity className="w-3 h-3" />
            {stressZone === 'optimal' ? 'Active' : stressZone === 'safe' ? 'Stable' : 'Warning'}
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-2">{config.description}</p>
      </div>

      {/* Brix Display - บันทึกด้วยมือ (Refractometer) */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-muted-foreground">Brix (บันทึกล่าสุด)</span>
          <span className="text-xs text-muted-foreground">เป้าหมาย: {targetBrix}</span>
        </div>

        <div className="flex items-end gap-2 mb-2">
          <span className={`text-4xl font-bold ${config.color}`}>{animatedBrix.toFixed(1)}</span>
          <span className="text-lg text-muted-foreground mb-1">°Bx</span>
          <div className="flex-1" />
          <div className="flex items-center gap-1 text-primary">
            <TrendingUp className="w-4 h-4" />
            <span className="text-sm font-medium">+0.3 /day</span>
          </div>
        </div>

        {/* Progress to Target */}
        <div className="relative h-3 bg-muted rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${
              stressZone === 'danger' ? 'bg-destructive' :
              stressZone === 'optimal' ? 'bg-gradient-to-r from-harvest to-primary' :
              'bg-primary'
            }`}
            style={{ width: `${Math.min(100, (animatedBrix / targetBrix) * 100)}%` }}
          />
          <div
            className="absolute top-0 h-full w-0.5 bg-foreground/50"
            style={{ left: '100%', transform: 'translateX(-2px)' }}
          />
        </div>
        <p className="text-xs text-muted-foreground mt-1 text-right">
          {((animatedBrix / targetBrix) * 100).toFixed(0)}% of target
        </p>
      </div>

      {/* Stress Meter */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-muted-foreground">Stress Level</span>
          <span className="text-xs font-bold text-foreground">{stressPercentage.toFixed(0)}%</span>
        </div>

        <div className="relative h-4 rounded-full overflow-hidden bg-gradient-to-r from-primary via-harvest to-destructive">
          {/* Zone markers */}
          <div className="absolute inset-0 flex">
            <div className="w-1/3 border-r border-white/30" />
            <div className="w-1/3 border-r border-white/30" />
            <div className="w-1/3" />
          </div>

          {/* Current position indicator */}
          <div
            className="absolute top-0 h-full w-1 bg-white shadow-lg transition-all duration-500"
            style={{ left: `${stressPercentage}%`, transform: 'translateX(-50%)' }}
          >
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-foreground" />
          </div>
        </div>

        <div className="flex justify-between mt-1 text-xs text-muted-foreground">
          <span>Safe</span>
          <span className="text-harvest font-medium">Sweet Spot</span>
          <span>Danger</span>
        </div>
      </div>

      {/* Environmental Metrics Grid */}
      <div className="p-4 grid grid-cols-2 gap-3">
        <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Droplets className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Soil Moisture</p>
            <p className="text-sm font-bold text-foreground">{moisture}%</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
          <div className="w-8 h-8 rounded-lg bg-alert/10 flex items-center justify-center">
            <Thermometer className="w-4 h-4 text-alert" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Temperature</p>
            <p className="text-sm font-bold text-foreground">{temperature}°C</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
          <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
            <Wind className="w-4 h-4 text-accent" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Humidity</p>
            <p className="text-sm font-bold text-foreground">{humidity}%</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
          <div className="w-8 h-8 rounded-lg bg-harvest/10 flex items-center justify-center">
            <Sun className="w-4 h-4 text-harvest" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Light (PPFD)</p>
            <p className="text-sm font-bold text-foreground">{(light / 54).toFixed(0)} µmol</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StressMonitorGauge;
