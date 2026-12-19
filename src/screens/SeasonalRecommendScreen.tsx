import { useState } from 'react';
import { ChevronLeft, Leaf, Sun, CloudRain, Snowflake, ThermometerSun, Droplets, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';
import CropMark from '@/components/CropMark';

interface SeasonalRecommendScreenProps {
  onBack?: () => void;
}

interface PlantRecommendation {
  id: string;
  name: string;
  emoji: string;
  suitability: number;
  growthDays: number;
  expectedYield: string;
  riskLevel: 'low' | 'medium' | 'high';
  tips: string[];
  bestMonths: string;
}

const SeasonalRecommendScreen = ({ onBack }: SeasonalRecommendScreenProps) => {
  const [currentSeason] = useState<'summer' | 'rainy' | 'winter'>('winter');

  const currentMonth = 'มกราคม';
  const currentTemp = 28;
  const currentHumidity = 65;

  const seasonConfig = {
    summer: { icon: <Sun className="w-6 h-6" />, name: 'ฤดูร้อน', color: 'text-harvest', bg: 'bg-harvest/10' },
    rainy: { icon: <CloudRain className="w-6 h-6" />, name: 'ฤดูฝน', color: 'text-primary', bg: 'bg-primary/10' },
    winter: { icon: <Snowflake className="w-6 h-6" />, name: 'ฤดูหนาว', color: 'text-accent', bg: 'bg-accent/10' },
  };

  const recommendations: PlantRecommendation[] = [
    {
      id: '1',
      name: 'สตรอเบอร์รี่',
      emoji: 'strawberry',
      suitability: 95,
      growthDays: 90,
      expectedYield: '2-3 กก./ต้น',
      riskLevel: 'low',
      tips: ['เหมาะมากในอากาศเย็น', 'ต้องการแสง 6-8 ชม./วัน', 'รดน้ำตอนเช้า'],
      bestMonths: 'พ.ย. - ก.พ.',
    },
    {
      id: '2',
      name: 'กะหล่ำปลี',
      emoji: '',
      suitability: 90,
      growthDays: 70,
      expectedYield: '1-2 กก./หัว',
      riskLevel: 'low',
      tips: ['ชอบอากาศเย็น 15-20°C', 'ให้ปุ๋ย N สูง', 'ระวังหนอน'],
      bestMonths: 'ต.ค. - ม.ค.',
    },
    {
      id: '3',
      name: 'มะเขือเทศ',
      emoji: 'tomato',
      suitability: 75,
      growthDays: 80,
      expectedYield: '3-5 กก./ต้น',
      riskLevel: 'medium',
      tips: ['อุณหภูมิเหมาะ 20-30°C', 'ต้องการน้ำสม่ำเสมอ', 'ค้างต้นให้ดี'],
      bestMonths: 'ต.ค. - มี.ค.',
    },
    {
      id: '4',
      name: 'เมลอน',
      emoji: 'melon',
      suitability: 60,
      growthDays: 90,
      expectedYield: '2-3 กก./ผล',
      riskLevel: 'medium',
      tips: ['อาจหนาวเกินไป', 'ต้องควบคุมอุณหภูมิ', 'ปลูกในโรงเรือน'],
      bestMonths: 'ก.พ. - เม.ย.',
    },
    {
      id: '5',
      name: 'แตงโม',
      emoji: 'watermelon',
      suitability: 40,
      growthDays: 85,
      expectedYield: '4-8 กก./ผล',
      riskLevel: 'high',
      tips: ['ไม่แนะนำในฤดูหนาว', 'ต้องการอุณหภูมิ 25-35°C', 'รอฤดูร้อน'],
      bestMonths: 'มี.ค. - มิ.ย.',
    },
  ];

  const getRiskBadge = (risk: 'low' | 'medium' | 'high') => {
    const config = {
      low: { text: 'ความเสี่ยงต่ำ', bg: 'bg-primary/10 text-primary' },
      medium: { text: 'ความเสี่ยงปานกลาง', bg: 'bg-harvest/10 text-harvest' },
      high: { text: 'ความเสี่ยงสูง', bg: 'bg-alert/10 text-alert' },
    };
    return config[risk];
  };

  return (
    <div className="flex flex-col min-h-screen pb-24">
      {/* Header */}
      <header className="px-5 py-4">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-card shadow-soft-md hover:shadow-soft-lg transition-shadow"
            >
              <ChevronLeft className="w-5 h-5 text-foreground" />
            </button>
          )}
          <div>
            <h1 className="text-xl font-bold text-foreground">แนะนำพืชตามฤดูกาล</h1>
            <p className="text-sm text-muted-foreground">เลือกพืชที่เหมาะกับสภาพอากาศ</p>
          </div>
        </div>
      </header>

      {/* Current Season Card */}
      <section className="px-5 py-3">
        <div className={`premium-card p-4 ${seasonConfig[currentSeason].bg} border border-current/20`}>
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl bg-white/50 ${seasonConfig[currentSeason].color}`}>
              {seasonConfig[currentSeason].icon}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-foreground">{seasonConfig[currentSeason].name}</h3>
                <span className="text-sm text-muted-foreground">• {currentMonth}</span>
              </div>
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-1">
                  <ThermometerSun className="w-4 h-4 text-alert" />
                  <span className="text-sm text-foreground">{currentTemp}°C</span>
                </div>
                <div className="flex items-center gap-1">
                  <Droplets className="w-4 h-4 text-primary" />
                  <span className="text-sm text-foreground">{currentHumidity}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pick of the season */}
      <section className="px-5 py-3">
        <div className="highlight-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="highlight-badge">
              <Leaf className="w-3 h-3" />
              แนะนำ
            </div>
          </div>
          <p className="text-sm text-foreground leading-relaxed">
           <strong>สตรอเบอร์รี่</strong> เหมาะที่สุดสำหรับช่วงนี้ อากาศเย็นช่วยให้ผลหวานและสีสวย คาดการณ์ผลผลิต 2-3 กก./ต้น ภายใน 90 วัน
          </p>
        </div>
      </section>

      {/* Plant Recommendations */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">พืชที่แนะนำ</h2>
        <div className="space-y-3">
          {recommendations.map((plant, index) => (
            <div
              key={plant.id}
              className="premium-card p-4 animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-start gap-3">
                {/* Emoji */}
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-accent/10 flex items-center justify-center text-3xl flex-shrink-0">
                  <CropMark name={plant.name} size="md" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-foreground whitespace-nowrap">{plant.name}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${getRiskBadge(plant.riskLevel).bg}`}>
                      {getRiskBadge(plant.riskLevel).text}
                    </span>
                  </div>

                  {/* Suitability Bar */}
                  <div className="mb-2">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-muted-foreground">ความเหมาะสม</span>
                      <span className={`font-bold ${plant.suitability >= 70 ? 'text-primary' : plant.suitability >= 50 ? 'text-harvest' : 'text-alert'}`}>
                        {plant.suitability}%
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          plant.suitability >= 70 ? 'bg-primary' : plant.suitability >= 50 ? 'bg-harvest' : 'bg-alert'
                        }`}
                        style={{ width: `${plant.suitability}%` }}
                      />
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2">
                    <span>{plant.growthDays} วัน</span>
                    <span>{plant.expectedYield}</span>
                    <span>{plant.bestMonths}</span>
                  </div>

                  {/* Tips */}
                  <div className="space-y-1">
                    {plant.tips.slice(0, 2).map((tip, idx) => (
                      <div key={idx} className="flex items-center gap-1 text-xs text-muted-foreground">
                        <CheckCircle2 className="w-3 h-3 text-primary flex-shrink-0" />
                        <span>{tip}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action */}
                <button className="px-3 py-2 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors">
                  เลือก
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Season Calendar */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">ปฏิทินฤดูกาล</h2>
        <div className="premium-card p-4">
          <div className="grid grid-cols-4 gap-2">
            {['พ.ย.', 'ธ.ค.', 'ม.ค.', 'ก.พ.'].map((month, idx) => (
              <div
                key={month}
                className={`p-3 rounded-xl text-center ${
                  idx === 2 ? 'bg-primary/20 border-2 border-primary' : 'bg-muted/50'
                }`}
              >
                <Snowflake className={`w-4 h-4 mx-auto mb-1 ${idx === 2 ? 'text-primary' : 'text-muted-foreground'}`} />
                <p className={`text-xs font-medium ${idx === 2 ? 'text-primary' : 'text-muted-foreground'}`}>{month}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground text-center mt-3">
            ช่วงหนาว: พฤศจิกายน - กุมภาพันธ์ เหมาะกับพืชเมืองหนาว
          </p>
        </div>
      </section>

      {/* Warning */}
      <section className="px-5 py-3">
        <div className="premium-card p-4 bg-alert/5 border border-alert/20">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-alert flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-foreground mb-1">ระวังในฤดูนี้</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• หมอกในตอนเช้า - เสี่ยงโรคราน้ำค้าง</li>
                <li>• อุณหภูมิกลางคืนต่ำ - คลุมผ้าพลาสติก</li>
                <li>• แมลงศัตรูพืชลดลง - โอกาสดีในการปลูก</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SeasonalRecommendScreen;
