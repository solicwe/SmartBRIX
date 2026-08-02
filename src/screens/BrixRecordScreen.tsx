import { useState, useMemo } from 'react';
import { ArrowLeft, Plus, TrendingUp, Target, Calendar, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, ReferenceLine, Tooltip, Area, AreaChart } from 'recharts';
import { initialPots } from '@/data/mockData';

interface BrixRecord {
  id: string;
  potId: string;
  potName: string;
  value: number;
  date: string;
  note?: string;
}

interface BrixRecordScreenProps {
  onBack: () => void;
}

// Mock historical data
const generateMockBrixData = () => {
  const records: BrixRecord[] = [];
  const pots = initialPots.slice(0, 3);
  const dates = ['15 ม.ค.', '18 ม.ค.', '21 ม.ค.', '24 ม.ค.', '27 ม.ค.', '30 ม.ค.', '2 ก.พ.'];

  pots.forEach(pot => {
    dates.forEach((date, idx) => {
      records.push({
        id: `${pot.id}-${idx}`,
        potId: pot.id,
        potName: pot.name,
        value: 8 + idx * 0.8 + Math.random() * 1.5,
        date,
      });
    });
  });

  return records;
};

const BrixRecordScreen = ({ onBack }: BrixRecordScreenProps) => {
  const [records, setRecords] = useState<BrixRecord[]>(generateMockBrixData);
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedPot, setSelectedPot] = useState(initialPots[0]?.id || '');
  const [brixValue, setBrixValue] = useState('');
  const [note, setNote] = useState('');

  const targetBrix = 15;

  // Chart data aggregated by date
  const chartData = useMemo(() => {
    const dates = ['15 ม.ค.', '18 ม.ค.', '21 ม.ค.', '24 ม.ค.', '27 ม.ค.', '30 ม.ค.', '2 ก.พ.'];
    return dates.map(date => {
      const dayRecords = records.filter(r => r.date === date);
      const avgBrix = dayRecords.length > 0
        ? dayRecords.reduce((sum, r) => sum + r.value, 0) / dayRecords.length
        : null;
      return { date, brix: avgBrix ? parseFloat(avgBrix.toFixed(1)) : null };
    });
  }, [records]);

  const latestAvgBrix = useMemo(() => {
    const recent = records.slice(-7);
    if (recent.length === 0) return 0;
    return parseFloat((recent.reduce((sum, r) => sum + r.value, 0) / recent.length).toFixed(1));
  }, [records]);

  const progressToTarget = Math.min(100, (latestAvgBrix / targetBrix) * 100);

  const handleAddRecord = () => {
    if (!selectedPot || !brixValue) {
      toast.error('กรุณากรอกข้อมูลให้ครบ');
      return;
    }

    const pot = initialPots.find(p => p.id === selectedPot);
    const newRecord: BrixRecord = {
      id: `record-${Date.now()}`,
      potId: selectedPot,
      potName: pot?.name || '',
      value: parseFloat(brixValue),
      date: 'วันนี้',
      note: note || undefined,
    };

    setRecords([...records, newRecord]);
    setBrixValue('');
    setNote('');
    setShowAddForm(false);
    toast.success('บันทึกค่า Brix เรียบร้อย', {
      description: `${pot?.name}: ${brixValue}° Brix`,
    });
  };

  const handleDeleteRecord = (recordId: string) => {
    setRecords(records.filter(r => r.id !== recordId));
    toast.success('ลบรายการเรียบร้อย');
  };

  return (
    <div className="flex flex-col min-h-screen pb-24 bg-background">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="flex items-center gap-3 px-4 py-4">
          <button
            onClick={onBack}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-foreground">บันทึกค่าความหวาน (Brix)</h1>
            <p className="text-xs text-muted-foreground">วัดด้วย Refractometer</p>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            บันทึก
          </button>
        </div>
      </header>

      {/* Summary Cards */}
      <section className="px-5 py-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="premium-card p-4 bg-gradient-to-br from-primary/5 to-accent/5">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              <span className="text-sm text-muted-foreground">Brix เฉลี่ย (ล่าสุด)</span>
            </div>
            <p className="text-3xl font-bold text-primary">{latestAvgBrix}°</p>
          </div>
          <div className="premium-card p-4 bg-gradient-to-br from-accent/5 to-harvest/5">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-5 h-5 text-accent" />
              <span className="text-sm text-muted-foreground">เป้าหมาย</span>
            </div>
            <p className="text-3xl font-bold text-accent">{targetBrix}°</p>
          </div>
        </div>

        {/* Progress to Target */}
        <div className="premium-card p-4 mt-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">ความคืบหน้าสู่เป้าหมาย</span>
            <span className="text-sm font-bold text-primary">{progressToTarget.toFixed(0)}%</span>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
              style={{ width: `${progressToTarget}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {progressToTarget >= 100
              ? 'ถึงเป้าหมายแล้ว! พร้อมเก็บเกี่ยว'
              : `ต้องเพิ่มอีก ${(targetBrix - latestAvgBrix).toFixed(1)}° Brix`}
          </p>
        </div>
      </section>

      {/* Trend Chart */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">แนวโน้มความหวาน (ตลอดฤดู)</h2>
        <div className="premium-card p-4">
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="brixGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 20]}
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [`${value}° Brix`, 'ค่า Brix']}
                />
                <ReferenceLine
                  y={targetBrix}
                  stroke="hsl(var(--accent))"
                  strokeDasharray="5 5"
                  label={{ value: `เป้า ${targetBrix}°`, fontSize: 10, fill: 'hsl(var(--accent))' }}
                />
                <Area
                  type="monotone"
                  dataKey="brix"
                  stroke="hsl(var(--primary))"
                  strokeWidth={3}
                  fill="url(#brixGradient)"
                  connectNulls
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            กราฟแสดงค่าเฉลี่ย Brix จากทุกกระถาง
          </p>
        </div>
      </section>

      {/* Recent Records */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">ประวัติการบันทึก</h2>
        <div className="space-y-2">
          {records.slice(-10).reverse().map((record, idx) => (
            <div
              key={record.id}
              className="premium-card p-3 flex items-center gap-3 animate-fade-in"
              style={{ animationDelay: `${idx * 30}ms` }}
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-lg">
                {initialPots.find(p => p.id === record.potId)?.icon || 'other'}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground">{record.potName}</span>
                  <span className="text-lg font-bold text-primary">{record.value.toFixed(1)}°</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Calendar className="w-3 h-3" />
                  <span>{record.date}</span>
                  {record.note && <span>• {record.note}</span>}
                </div>
              </div>
              <button
                onClick={() => handleDeleteRecord(record.id)}
                className="p-2 rounded-lg hover:bg-destructive/10 transition-colors"
              >
                <Trash2 className="w-4 h-4 text-destructive" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Add Record Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
            onClick={() => setShowAddForm(false)}
          />
          <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up p-5 pb-8">
            <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-4" />

            <h2 className="text-lg font-bold text-foreground mb-4">บันทึกค่า Brix</h2>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">เลือกกระถาง</label>
                <select
                  value={selectedPot}
                  onChange={(e) => setSelectedPot(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  {initialPots.map(pot => (
                    <option key={pot.id} value={pot.id}>
                      {pot.icon} {pot.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">ค่า Brix (°)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="30"
                  value={brixValue}
                  onChange={(e) => setBrixValue(e.target.value)}
                  placeholder="เช่น 12.5"
                  className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 text-2xl font-bold text-center"
                />
                <p className="text-xs text-muted-foreground mt-1 text-center">
                  อ่านค่าจาก Refractometer แล้วกรอกตัวเลข
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">บันทึก (ไม่บังคับ)</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="เช่น ผลที่ 3, แดดจัด"
                  className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <button
                onClick={handleAddRecord}
                className="w-full btn-gradient flex items-center justify-center gap-2"
              >
                <Save className="w-5 h-5" />
                บันทึกค่า Brix
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrixRecordScreen;
