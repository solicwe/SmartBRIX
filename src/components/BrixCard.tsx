import { TrendingUp } from 'lucide-react';

interface BrixCardProps {
  currentBrix: number;
  targetBrix: number;
  note: string;
  harvestDays: number;
  grade: string;
  delay?: number;
}

const BrixCard = ({ currentBrix, targetBrix, note, harvestDays, grade, delay = 0 }: BrixCardProps) => {
  const progress = (currentBrix / targetBrix) * 100;

  return (
    <div
      className="highlight-card p-5 animate-fade-in"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-accent/10">
            <TrendingUp className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">ค่าความหวาน (Brix)</h3>
            <span className="highlight-badge">บันทึกด้วย Refractometer</span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-accent">{currentBrix}</p>
          <p className="text-xs text-muted-foreground">/ {targetBrix} Brix</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-muted-foreground">ความคืบหน้าถึงเป้าหมาย</span>
          <span className="font-medium text-accent">{Math.round(progress)}%</span>
        </div>
        <div className="progress-bar">
          <div
            className="progress-fill accent"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      </div>

      {/* Note */}
      <div className="p-3 rounded-xl bg-white/60 border border-accent/10">
        <p className="text-sm text-foreground leading-relaxed">
          <span className="font-medium">บันทึก: </span>
          {note}
        </p>
      </div>

      {/* Stats Row */}
      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-accent/10">
        <div className="flex-1 text-center">
          <p className="text-lg font-bold text-foreground">{harvestDays}</p>
          <p className="text-xs text-muted-foreground">วันถึงเก็บเกี่ยว</p>
        </div>
        <div className="w-px h-10 bg-accent/20" />
        <div className="flex-1 text-center">
          <p className="text-lg font-bold text-primary">เกรด {grade}</p>
          <p className="text-xs text-muted-foreground">คุณภาพคาดการณ์</p>
        </div>
      </div>
    </div>
  );
};

export default BrixCard;
