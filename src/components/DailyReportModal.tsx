import { X, FileText, TrendingUp } from 'lucide-react';
import { useFarm } from '@/hooks/useFarm';
import { deriveAlerts, statusCounts, summarize } from '@/lib/backend/farm';

interface DailyReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DailyReportModal = ({ isOpen, onClose }: DailyReportModalProps) => {
  const { farm } = useFarm();
  if (!isOpen) return null;

  const counts = statusCounts(farm);
  const alerts = deriveAlerts(farm);
  const summaries = farm.pots.map((p) => summarize(farm, p.id)!);
  const todayKey = new Date().toISOString().slice(0, 10);
  const todayLog = farm.log.filter((l) => l.at.startsWith(todayKey)).length;

  // What to do next, worked out from the same numbers the report shows.
  const todo = [
    ...summaries.filter((s) => s.ready).map((s) => `เก็บเกี่ยว ${s.pot.name} ตอนนี้ Brix ถึงเป้าแล้ว`),
    ...farm.pots.filter((p) => p.moisture < 30).map((p) => `รดน้ำ ${p.name} ความชื้นดินเหลือ ${p.moisture}%`),
    ...summaries
      .filter((s) => !s.ready && s.brix !== null && s.daysToTarget === null && s.pot.recipeId !== 'sweet')
      .map((s) => `ลองเปลี่ยน ${s.pot.name} เป็นสูตรเร่งหวาน ค่า Brix ยังไม่เพิ่มขึ้น`),
    ...farm.devices.filter((d) => !d.online).map((d) => `ตรวจ ${d.name} ที่ออฟไลน์อยู่`),
    ...farm.devices.filter((d) => d.online && d.battery < d.batteryAlertBelow).map((d) => `เปลี่ยนแบต ${d.name} เหลือ ${d.battery}%`),
  ];

  const today = new Date().toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up p-5 pb-8 max-h-[85vh] overflow-y-auto">
        {/* Handle */}
        <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-4" />

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-accent/10">
              <FileText className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">รายงานประจำวัน</h2>
              <p className="text-sm text-muted-foreground">{today}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Summary Card */}
        <div className="premium-card p-4 mb-4 border-l-4 border-primary">
          <h3 className="font-semibold text-foreground mb-2">สรุปภาพรวม</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            ฟาร์มมี {farm.pots.length} กระถาง กำลังโต {counts.growing} ช่วง Stress {counts.stressed} พร้อมเก็บเกี่ยว {counts.ready}
            {' '}มีเรื่องที่ต้องดู <span className="text-primary font-medium">{alerts.length} รายการ</span>
            {' '}วันนี้สั่งงานและบันทึกไป {todayLog} ครั้ง
          </p>
        </div>

        {/* Per pot */}
        <div className="space-y-3 mb-4">
          <h3 className="font-semibold text-foreground">ความหวานรายกระถาง</h3>
          {summaries.map((s) => (
            <div key={s.pot.id} className="premium-card p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-foreground truncate">{s.pot.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {s.brix === null
                      ? 'ยังไม่มีค่า Brix'
                      : `Brix ${s.brix}° จากเป้า ${s.pot.targetBrix}° เกรด ${s.grade}${s.ready ? ' พร้อมเก็บเกี่ยว' : s.daysToTarget !== null ? ` อีก ~${s.daysToTarget} วัน` : ' ค่ายังไม่เพิ่มขึ้น'}`}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Suggestions */}
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">สิ่งที่ควรทำต่อ</h3>
          <div className="premium-card p-4 bg-accent/5 border border-accent/20">
            <ul className="space-y-2 text-sm text-muted-foreground">
              {todo.length === 0 && <li>ไม่มีเรื่องเร่งด่วน</li>}
              {todo.map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyReportModal;
