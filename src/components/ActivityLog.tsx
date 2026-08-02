import { useState } from 'react';
import { X, Droplets, Wind, ThermometerSun, Zap, Bell, Check, AlertTriangle, Clock, Filter } from 'lucide-react';

interface ActivityLogProps {
  isOpen: boolean;
  onClose: () => void;
}

interface LogEntry {
  id: string;
  time: string;
  type: 'watering' | 'misting' | 'fan' | 'system' | 'alert' | 'success';
  title: string;
  description: string;
  source: 'auto' | 'manual' | 'system';
}

type LogFilter = 'all' | LogEntry['source'];

const filters: Array<{ id: LogFilter; label: string }> = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'auto', label: 'อัตโนมัติ' },
  { id: 'system', label: 'ระบบ' },
  { id: 'manual', label: 'ด้วยมือ' },
];

const mockLogs: LogEntry[] = [
  { id: '1', time: '10:30', type: 'watering', title: 'ปั๊มน้ำทำงาน', description: 'รดน้ำอัตโนมัติตามสูตรหวานฉ่ำ', source: 'auto' },
  { id: '2', time: '10:15', type: 'system', title: 'ระบบปรับสูตร', description: 'ตรวจพบความชื้นต่ำ ปรับเพิ่มรอบพ่นหมอก', source: 'system' },
  { id: '3', time: '09:45', type: 'misting', title: 'เปิดพ่นหมอก', description: 'ลดอุณหภูมิโรงเรือน (32°C → 28°C)', source: 'auto' },
  { id: '4', time: '09:30', type: 'alert', title: 'อุณหภูมิสูงเกิน', description: 'ตรวจพบ 34°C ระบบเริ่มแก้ไข', source: 'auto' },
  { id: '5', time: '09:00', type: 'fan', title: 'พัดลมทำงาน', description: 'เปิดระบายอากาศ 70%', source: 'auto' },
  { id: '6', time: '08:30', type: 'success', title: 'Brix บันทึกแล้ว', description: 'คุณบันทึก Brix 14.2° สำหรับเมลอน #01', source: 'manual' },
  { id: '7', time: '08:00', type: 'watering', title: 'รอบรดน้ำเช้า', description: 'ปั๊มน้ำทำงาน 5 นาที ทุกโซน', source: 'auto' },
  { id: '8', time: '07:30', type: 'system', title: 'รายงานประจำวัน', description: 'พืชอยู่ในสถานะปกติ พร้อมเก็บเกี่ยว 5 กระถาง', source: 'system' },
  { id: '9', time: '06:00', type: 'misting', title: 'พ่นหมอกอัตโนมัติ', description: 'รักษาความชื้นอากาศช่วงเช้า', source: 'auto' },
  { id: '10', time: '05:30', type: 'fan', title: 'ระบายอากาศ', description: 'เปิดพัดลมหมุนเวียนอากาศ', source: 'auto' },
];

const getIcon = (type: LogEntry['type']) => {
  switch (type) {
    case 'watering': return <Droplets className="w-4 h-4" />;
    case 'misting': return <ThermometerSun className="w-4 h-4" />;
    case 'fan': return <Wind className="w-4 h-4" />;
    case 'system': return <Zap className="w-4 h-4" />;
    case 'alert': return <AlertTriangle className="w-4 h-4" />;
    case 'success': return <Check className="w-4 h-4" />;
    default: return <Bell className="w-4 h-4" />;
  }
};

const getColor = (type: LogEntry['type']) => {
  switch (type) {
    case 'watering': return 'bg-primary/10 text-primary';
    case 'misting': return 'bg-accent/10 text-accent';
    case 'fan': return 'bg-harvest/10 text-harvest';
    case 'system': return 'bg-purple-500/10 text-purple-500';
    case 'alert': return 'bg-alert/10 text-alert';
    case 'success': return 'bg-green-500/10 text-green-500';
    default: return 'bg-muted text-muted-foreground';
  }
};

const getSourceBadge = (source: LogEntry['source']) => {
  switch (source) {
    case 'auto': return <span className="px-1.5 py-0.5 bg-primary/10 text-primary text-[10px] rounded-full">อัตโนมัติ</span>;
    case 'manual': return <span className="px-1.5 py-0.5 bg-harvest/10 text-harvest text-[10px] rounded-full">ด้วยมือ</span>;
    case 'system': return <span className="px-1.5 py-0.5 bg-purple-500/10 text-purple-500 text-[10px] rounded-full">ระบบ</span>;
  }
};

const ActivityLog = ({ isOpen, onClose }: ActivityLogProps) => {
  const [filter, setFilter] = useState<LogFilter>('all');

  if (!isOpen) return null;

  const filteredLogs = mockLogs.filter(log => {
    if (filter === 'all') return true;
    return log.source === filter;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up max-h-[85vh] overflow-hidden flex flex-col">
        {/* Handle */}
        <div className="sticky top-0 bg-card pt-3 pb-2 z-10 px-5">
          <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-3" />
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                ประวัติการทำงาน
              </h2>
              <p className="text-sm text-muted-foreground">วันนี้ • {mockLogs.length} กิจกรรม</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>

          {/* Filters */}
          <div className="flex gap-2 mt-3 overflow-x-auto hide-scrollbar">
            {filters.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  filter === f.id
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Log List */}
        <div className="flex-1 overflow-y-auto px-5 py-3">
          <div className="space-y-3">
            {filteredLogs.map((log, index) => (
              <div
                key={log.id}
                className="flex items-start gap-3 animate-fade-in"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                {/* Time */}
                <div className="w-12 text-right">
                  <span className="text-xs font-medium text-muted-foreground">{log.time}</span>
                </div>

                {/* Icon */}
                <div className={`p-2 rounded-xl ${getColor(log.type)}`}>
                  {getIcon(log.type)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-foreground text-sm">{log.title}</p>
                    {getSourceBadge(log.source)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{log.description}</p>
                </div>
              </div>
            ))}
          </div>

          {filteredLogs.length === 0 && (
            <div className="text-center py-10">
              <p className="text-muted-foreground">ไม่พบกิจกรรมในหมวดนี้</p>
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="sticky bottom-0 bg-card p-5 border-t border-border">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-2 rounded-xl bg-primary/5">
              <p className="text-lg font-bold text-primary">8</p>
              <p className="text-xs text-muted-foreground">อัตโนมัติ</p>
            </div>
            <div className="p-2 rounded-xl bg-purple-500/5">
              <p className="text-lg font-bold text-purple-500">2</p>
              <p className="text-xs text-muted-foreground">ระบบปรับ</p>
            </div>
            <div className="p-2 rounded-xl bg-harvest/5">
              <p className="text-lg font-bold text-harvest">1</p>
              <p className="text-xs text-muted-foreground">ด้วยมือ</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityLog;
