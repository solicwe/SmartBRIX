import { useState, useEffect } from 'react';
import { Thermometer, CloudRain, Wind, Snowflake, X, Check, Settings2 } from 'lucide-react';
import { toast } from 'sonner';

interface WeatherCondition {
  type: 'heat' | 'cold' | 'rain' | 'humidity';
  severity: 'low' | 'medium' | 'high';
  value: number;
  threshold: number;
}

interface RecipeAdjustment {
  parameter: string;
  from: number;
  to: number;
  reason: string;
}

interface DynamicRecipeAlertProps {
  temperature: number;
  humidity: number;
  onDismiss?: () => void;
  onApply?: (adjustments: RecipeAdjustment[]) => void;
}

const DynamicRecipeAlert = ({ temperature, humidity, onDismiss, onApply }: DynamicRecipeAlertProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [adjustments, setAdjustments] = useState<RecipeAdjustment[]>([]);
  const [weatherCondition, setWeatherCondition] = useState<WeatherCondition | null>(null);
  const [isAutoMode, setIsAutoMode] = useState(true);

  // Check for weather conditions that require adjustment
  useEffect(() => {
    let condition: WeatherCondition | null = null;
    let newAdjustments: RecipeAdjustment[] = [];

    // Heat detection
    if (temperature > 35) {
      condition = {
        type: 'heat',
        severity: temperature > 40 ? 'high' : temperature > 37 ? 'medium' : 'low',
        value: temperature,
        threshold: 35,
      };
      newAdjustments = [
        {
          parameter: 'รอบพ่นหมอก',
          from: 2,
          to: 5,
          reason: 'เพิ่มความถี่พ่นหมอกเพื่อลดอุณหภูมิ',
        },
        {
          parameter: 'รอบรดน้ำ',
          from: 3,
          to: 5,
          reason: 'เพิ่มความถี่รดน้ำเพื่อระบายความร้อน',
        },
        {
          parameter: 'พัดลมระบาย',
          from: 50,
          to: 100,
          reason: 'เปิดพัดลมเต็มกำลังเพื่อลดความร้อน',
        },
      ];
    }
    // Cold detection
    else if (temperature < 15) {
      condition = {
        type: 'cold',
        severity: temperature < 10 ? 'high' : temperature < 12 ? 'medium' : 'low',
        value: temperature,
        threshold: 15,
      };
      newAdjustments = [
        {
          parameter: 'รอบรดน้ำ',
          from: 4,
          to: 2,
          reason: 'ลดการรดน้ำป้องกันรากเน่า',
        },
        {
          parameter: 'รอบพ่นหมอก',
          from: 4,
          to: 1,
          reason: 'ลดความชื้นในอากาศ',
        },
      ];
    }
    // High humidity
    else if (humidity > 85) {
      condition = {
        type: 'humidity',
        severity: humidity > 95 ? 'high' : humidity > 90 ? 'medium' : 'low',
        value: humidity,
        threshold: 85,
      };
      newAdjustments = [
        {
          parameter: 'พัดลมระบาย',
          from: 50,
          to: 100,
          reason: 'เพิ่มการระบายอากาศป้องกันเชื้อรา',
        },
        {
          parameter: 'รอบพ่นหมอก',
          from: 4,
          to: 0,
          reason: 'ปิดระบบพ่นหมอกชั่วคราว',
        },
        {
          parameter: 'รอบรดน้ำ',
          from: 4,
          to: 2,
          reason: 'ลดความถี่รดน้ำ',
        },
      ];
    }

    if (condition) {
      setWeatherCondition(condition);
      setAdjustments(newAdjustments);
      setIsVisible(true);

      // Auto-apply if in auto mode and severity is high
      if (isAutoMode && condition.severity === 'high') {
        handleAutoApply(newAdjustments, condition);
      }
    } else {
      setIsVisible(false);
    }
  }, [temperature, humidity, isAutoMode]);

  const handleAutoApply = (adjustments: RecipeAdjustment[], condition: WeatherCondition) => {
    toast.success(`Auto-Cooling Activated`, {
      description: `ตรวจพบ${condition.type === 'heat' ? 'ความร้อนสูง' : condition.type === 'cold' ? 'อากาศเย็น' : 'ความชื้นสูง'}! ระบบกำลังปรับลดความเครียดเพื่อรักษาชีวิตต้นพืช`,
      duration: 5000,
    });
    onApply?.(adjustments);
  };

  const handleApply = () => {
    toast.success('ปรับสูตรเรียบร้อย', {
      description: 'ระบบได้ปรับการตั้งค่าตามสภาพอากาศแล้ว',
    });
    onApply?.(adjustments);
    setIsVisible(false);
  };

  const handleDismiss = () => {
    setIsVisible(false);
    onDismiss?.();
  };

  if (!isVisible || !weatherCondition) return null;

  const conditionConfig = {
    heat: {
      icon: Thermometer,
      title: 'ตรวจพบความร้อนสูง!',
      titleEn: 'High Temperature Detected',
      iconColor: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
      borderColor: 'border-orange-500/30',
      gradient: 'from-orange-500/20 to-red-500/10',
    },
    cold: {
      icon: Snowflake,
      title: 'ตรวจพบอากาศเย็น!',
      titleEn: 'Cold Weather Detected',
      iconColor: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/30',
      gradient: 'from-blue-500/20 to-cyan-500/10',
    },
    rain: {
      icon: CloudRain,
      title: 'ตรวจพบฝนตก!',
      titleEn: 'Rain Detected',
      iconColor: 'text-blue-400',
      bgColor: 'bg-blue-400/10',
      borderColor: 'border-blue-400/30',
      gradient: 'from-blue-400/20 to-slate-500/10',
    },
    humidity: {
      icon: Wind,
      title: 'ความชื้นสูงผิดปกติ!',
      titleEn: 'High Humidity Detected',
      iconColor: 'text-cyan-500',
      bgColor: 'bg-cyan-500/10',
      borderColor: 'border-cyan-500/30',
      gradient: 'from-cyan-500/20 to-blue-500/10',
    },
  };

  const config = conditionConfig[weatherCondition.type];
  const Icon = config.icon;

  return (
    <div className={`premium-card overflow-hidden border ${config.borderColor} animate-fade-in`}>
      {/* Header */}
      <div className={`px-4 py-3 bg-gradient-to-r ${config.gradient}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${config.bgColor} flex items-center justify-center animate-pulse`}>
              <Icon className={`w-5 h-5 ${config.iconColor}`} />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">{config.title}</p>
              <p className="text-xs text-muted-foreground">{config.titleEn}</p>
            </div>
          </div>
          <button onClick={handleDismiss} className="p-1 hover:bg-muted rounded">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Current Value */}
      <div className="px-4 py-3 border-b border-border">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {weatherCondition.type === 'heat' || weatherCondition.type === 'cold' ? 'อุณหภูมิปัจจุบัน' : 'ความชื้นปัจจุบัน'}
          </span>
          <span className={`text-lg font-bold ${config.iconColor}`}>
            {weatherCondition.value}
            {weatherCondition.type === 'heat' || weatherCondition.type === 'cold' ? '°C' : '%'}
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          เกินค่าเกณฑ์ ({weatherCondition.threshold}{weatherCondition.type === 'heat' || weatherCondition.type === 'cold' ? '°C' : '%'})
          → ระบบกำลังปรับสูตรอัตโนมัติ
        </p>
      </div>

      {/* Adjustments */}
      <div className="p-4 space-y-2">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-muted-foreground">การปรับค่าอัตโนมัติ:</span>
          <div className="flex items-center gap-2">
            <Settings2 className="w-3 h-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Auto Mode: {isAutoMode ? 'ON' : 'OFF'}</span>
          </div>
        </div>

        {adjustments.map((adj, index) => (
          <div key={index} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
            <div className="flex-1">
              <p className="text-xs font-medium text-foreground">{adj.parameter}</p>
              <p className="text-xs text-muted-foreground">{adj.reason}</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-muted-foreground line-through">{adj.from}</span>
              <span className="mx-1 text-xs text-muted-foreground">→</span>
              <span className="text-sm font-bold text-primary">{adj.to}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="px-4 pb-4 flex gap-2">
        <button
          onClick={handleApply}
          className="flex-1 btn-gradient flex items-center justify-center gap-2 py-2"
        >
          <Check className="w-4 h-4" />
          <span className="text-sm">ยืนยันการปรับ</span>
        </button>
        <button
          onClick={handleDismiss}
          className="px-4 py-2 rounded-xl bg-muted text-muted-foreground hover:bg-muted/80 text-sm"
        >
          ข้าม
        </button>
      </div>
    </div>
  );
};

export default DynamicRecipeAlert;
