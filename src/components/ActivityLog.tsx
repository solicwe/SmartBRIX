import { useState } from 'react';
import { X, Droplets, Wind, ThermometerSun, Zap, Check, Clock } from 'lucide-react';
import { useFarm } from '@/hooks/useFarm';
import type { LogEntry } from '@/lib/backend/farm';

interface ActivityLogProps {
  isOpen: boolean;
  onClose: () => void;
}

type Kind = 'watering' | 'misting' | 'fan' | 'brix' | 'setting';
type LogFilter = 'all' | 'device' | 'brix' | 'setting';

const filters: Array<{ id: LogFilter; label: string }> = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'device', label: 'สั่งอุปกรณ์' },
  { id: 'brix', label: 'บันทึก Brix' },
  { id: 'setting', label: 'สูตรและตั้งค่า' },
];

const kindOf = (entry: LogEntry): Kind => {
  if (entry.text.includes('รดน้ำ')) return 'watering';
  if (entry.text.includes('พ่นหมอก')) return 'misting';
  if (entry.text.includes('พัดลม')) return 'fan';
  if (entry.text.includes('Brix') && entry.text.startsWith('บันทึก')) return 'brix';
  return 'setting';
};

const groupOf = (kind: Kind): Exclude<LogFilter, 'all'> =>
  kind === 'brix' ? 'brix' : kind === 'setting' ? 'setting' : 'device';

const ICON: Record<Kind, JSX.Element> = {
  watering: <Droplets className="w-4 h-4" />,
  misting: <ThermometerSun className="w-4 h-4" />,
  fan: <Wind className="w-4 h-4" />,
  brix: <Check className="w-4 h-4" />,
  setting: <Zap className="w-4 h-4" />,
};

const COLOR: Record<Kind, string> = {
  watering: 'bg-primary/10 text-primary',
  misting: 'bg-accent/10 text-accent',
  fan: 'bg-harvest/10 text-harvest',
  brix: 'bg-green-500/10 text-green-600',
  setting: 'bg-purple-500/10 text-purple-500',
};

const when = (iso: string) =>
  new Date(iso).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const ActivityLog = ({ isOpen, onClose }: ActivityLogProps) => {
  const { farm } = useFarm();
  const [filter, setFilter] = useState<LogFilter>('all');

  if (!isOpen) return null;

  const entries = farm.log.map((e) => ({ ...e, kind: kindOf(e) }));
  const shown = entries.filter((e) => filter === 'all' || groupOf(e.kind) === filter);
  const count = (g: Exclude<LogFilter, 'all'>) => entries.filter((e) => groupOf(e.kind) === g).length;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up max-h-[85vh] overflow-hidden flex flex-col">
        <div className="sticky top-0 bg-card pt-3 pb-2 z-10 px-5">
          <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-3" />
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                ประวัติการทำงาน
              </h2>
              <p className="text-sm text-muted-foreground">{entries.length} กิจกรรม</p>
            </div>
            <button onClick={onClose} aria-label="ปิด" className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors">
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>

          <div className="flex gap-2 mt-3 overflow-x-auto hide-scrollbar">
            {filters.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  filter === f.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-3">
          <div className="space-y-3">
            {shown.map((log) => (
              <div key={log.id} className="flex items-start gap-3">
                <div className={`p-2 rounded-xl ${COLOR[log.kind]}`}>{ICON[log.kind]}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground text-sm break-words">{log.text}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{when(log.at)}</p>
                </div>
              </div>
            ))}
          </div>

          {shown.length === 0 && (
            <div className="text-center py-10">
              <p className="text-muted-foreground">
                {entries.length === 0 ? 'ยังไม่มีกิจกรรม ลองสั่งรดน้ำหรือบันทึก Brix' : 'ไม่พบกิจกรรมในหมวดนี้'}
              </p>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 bg-card p-5 border-t border-border">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-2 rounded-xl bg-primary/5">
              <p className="text-lg font-bold text-primary">{count('device')}</p>
              <p className="text-xs text-muted-foreground">สั่งอุปกรณ์</p>
            </div>
            <div className="p-2 rounded-xl bg-green-500/5">
              <p className="text-lg font-bold text-green-600">{count('brix')}</p>
              <p className="text-xs text-muted-foreground">บันทึก Brix</p>
            </div>
            <div className="p-2 rounded-xl bg-purple-500/5">
              <p className="text-lg font-bold text-purple-500">{count('setting')}</p>
              <p className="text-xs text-muted-foreground">สูตรและตั้งค่า</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityLog;
