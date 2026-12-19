import { useState } from 'react';
import { ArrowLeft, Plus, Battery, BatteryLow, Wifi, WifiOff, RotateCw, Trash2, Settings2, QrCode, X } from 'lucide-react';
import { toast } from 'sonner';
import { Area, AreaChart, ResponsiveContainer, YAxis } from 'recharts';
import { useFarm } from '@/hooks/useFarm';
import { registerDevice, removeDevice, updateDevice, addLog, DEVICE_CODE, type Device } from '@/lib/backend/farm';
import type { LinkedDevice } from '@/types';
import QRScannerModal from '@/components/QRScannerModal';
import { sendIotCommand } from '@/lib/iot';

interface DevicesScreenProps {
  onBack: () => void;
}

const TYPES: LinkedDevice['type'][] = ['Moisture', 'Temp/Humidity', 'Light', 'Pump', 'Valve', 'Misting', 'Fan'];
const TYPE_LABEL: Record<LinkedDevice['type'], string> = {
  Moisture: 'เซนเซอร์ความชื้นดิน',
  'Temp/Humidity': 'เซนเซอร์อุณหภูมิ/ความชื้น',
  Light: 'เซนเซอร์แสง',
  Pump: 'ปั๊มน้ำ',
  Valve: 'วาล์วน้ำ',
  Misting: 'หัวพ่นหมอก',
  Fan: 'พัดลม',
};

const Bars = ({ level }: { level: number }) => (
  <span className="inline-flex items-end gap-0.5 h-3" aria-label={`สัญญาณ ${level} จาก 5`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <span key={i} className={`w-1 rounded-sm ${i <= level ? 'bg-primary' : 'bg-muted-foreground/25'}`} style={{ height: `${i * 20}%` }} />
    ))}
  </span>
);

const DevicesScreen = ({ onBack }: DevicesScreenProps) => {
  const { farm, update } = useFarm();
  const [openId, setOpenId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [showScan, setShowScan] = useState(false);
  const [form, setForm] = useState({ code: '', name: '', type: 'Moisture' as LinkedDevice['type'], potId: '' });

  const online = farm.devices.filter((d) => d.online).length;
  const low = farm.devices.filter((d) => d.battery < d.batteryAlertBelow).length;

  const potName = (id: string | null) => farm.pots.find((p) => p.id === id)?.name ?? 'ยังไม่ผูกกระถาง';

  const save = (id: string, patch: Parameters<typeof updateDevice>[2], message?: string) => {
    update((f) => updateDevice(f, id, patch));
    if (message) toast.success(message);
  };

  // A restart takes the device off the air for a moment; the controller
  // brings it back when it reconnects.
  const restart = async (d: Device) => {
    let simulated = false;
    try {
      simulated = (await sendIotCommand('restart', d.code)).simulated;
    } catch {
      toast.error(`ส่งคำสั่งรีสตาร์ท ${d.name} ไม่สำเร็จ`, { description: 'ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่' });
      return;
    }
    update((f) => addLog(updateDevice(f, d.id, { online: false }), `สั่งรีสตาร์ท ${d.name}`));
    toast.info(`กำลังรีสตาร์ท ${d.name}`, simulated ? { description: 'โหมดจำลอง ยังไม่ได้ต่อกล่องควบคุม' } : undefined);
    window.setTimeout(() => {
      update((f) => updateDevice(f, d.id, { online: true }));
      toast.success(`${d.name} กลับมาออนไลน์แล้ว`);
    }, 3000);
  };

  const remove = (d: Device) => {
    if (!window.confirm(`ลบ ${d.name} ออกจากฟาร์ม?`)) return;
    update((f) => removeDevice(f, d.id));
    setOpenId(null);
    toast.success(`ลบ ${d.name} แล้ว`);
  };

  const register = () => {
    try {
      update((f) => registerDevice(f, form.code, form.type, form.name, form.potId || null));
      toast.success('ลงทะเบียนอุปกรณ์แล้ว');
      setForm({ code: '', name: '', type: 'Moisture', potId: '' });
      setShowAdd(false);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <div className="flex flex-col min-h-screen pb-24 bg-background">
      <header className="sticky top-0 z-20 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="flex items-center gap-3 px-4 py-4">
          <button onClick={onBack} aria-label="กลับ" className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors">
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold text-foreground">จัดการอุปกรณ์ IoT</h1>
            <p className="text-xs text-muted-foreground">ออนไลน์ {online}/{farm.devices.length} · แบตต่ำ {low}</p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            เพิ่ม
          </button>
        </div>
      </header>

      <section className="px-5 py-4 space-y-3">
        {farm.devices.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-10">ยังไม่มีอุปกรณ์ กด "เพิ่ม" เพื่อลงทะเบียน</p>
        )}
        {farm.devices.map((d) => {
          const isOpen = openId === d.id;
          const lowBattery = d.battery < d.batteryAlertBelow;
          return (
            <div key={d.id} className="premium-card p-4">
              <button className="w-full flex items-center gap-3 text-left" onClick={() => setOpenId(isOpen ? null : d.id)}>
                <div className={`p-2 rounded-xl ${d.online ? 'bg-primary/10' : 'bg-muted'}`}>
                  {d.online ? <Wifi className="w-5 h-5 text-primary" /> : <WifiOff className="w-5 h-5 text-muted-foreground" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground truncate">{d.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{d.code} · {potName(d.potId)}</p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className={`flex items-center gap-1 text-xs font-medium ${lowBattery ? 'text-destructive' : 'text-foreground'}`}>
                    {lowBattery ? <BatteryLow className="w-4 h-4" /> : <Battery className="w-4 h-4" />}
                    {d.battery}%
                  </span>
                  {d.online ? <Bars level={d.signal} /> : <span className="text-[10px] text-muted-foreground">ออฟไลน์</span>}
                </div>
              </button>

              {isOpen && (
                <div className="mt-4 space-y-4 border-t border-border pt-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">แบตเตอรี่ย้อนหลัง {d.batteryHistory.length} วัน</p>
                    <div className="h-20">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={d.batteryHistory.map((v, i) => ({ i, v }))} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                          <YAxis domain={[0, 100]} hide />
                          <Area type="monotone" dataKey="v" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.15)" strokeWidth={2} isAnimationActive={false} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs text-muted-foreground">
                      อ่านค่าทุก
                      <select
                        value={d.readIntervalMin}
                        onChange={(e) => save(d.id, { readIntervalMin: Number(e.target.value) }, 'บันทึกความถี่แล้ว')}
                        className="mt-1 w-full px-3 py-2 rounded-xl bg-muted border border-border text-sm text-foreground"
                      >
                        {[1, 5, 15, 30, 60].map((m) => (
                          <option key={m} value={m}>{m} นาที</option>
                        ))}
                      </select>
                    </label>
                    <label className="text-xs text-muted-foreground">
                      เตือนเมื่อแบตต่ำกว่า
                      <select
                        value={d.batteryAlertBelow}
                        onChange={(e) => save(d.id, { batteryAlertBelow: Number(e.target.value) }, 'บันทึกระดับแจ้งเตือนแล้ว')}
                        className="mt-1 w-full px-3 py-2 rounded-xl bg-muted border border-border text-sm text-foreground"
                      >
                        {[10, 15, 20, 30, 40].map((m) => (
                          <option key={m} value={m}>{m}%</option>
                        ))}
                      </select>
                    </label>
                    <label className="text-xs text-muted-foreground col-span-2">
                      ผูกกับกระถาง
                      <select
                        value={d.potId ?? ''}
                        onChange={(e) => save(d.id, { potId: e.target.value || null }, 'ผูกอุปกรณ์แล้ว')}
                        className="mt-1 w-full px-3 py-2 rounded-xl bg-muted border border-border text-sm text-foreground"
                      >
                        <option value="">ยังไม่ผูก</option>
                        {farm.pots.map((p) => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => restart(d)}
                      disabled={!d.online}
                      className="flex-1 py-2.5 rounded-xl bg-accent/10 text-accent text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <RotateCw className="w-4 h-4" /> รีสตาร์ท
                    </button>
                    <button
                      onClick={() => remove(d)}
                      className="flex-1 py-2.5 rounded-xl bg-destructive/10 text-destructive text-sm font-medium flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" /> ลบ
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Settings2 className="w-3 h-3" />
          ค่าแบตเตอรี่และสัญญาณเป็นข้อมูลตัวอย่าง จนกว่ากล่อง ESP32 จะส่งค่าจริงเข้ามา
        </p>
      </section>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowAdd(false)} />
          <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up p-5 pb-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-foreground">ลงทะเบียนอุปกรณ์ใหม่</h2>
              <button onClick={() => setShowAdd(false)} aria-label="ปิด" className="p-2 rounded-xl bg-muted">
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">รหัสอุปกรณ์ (บนสติกเกอร์)</label>
              <div className="flex gap-2">
                <input
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="SBX-0000"
                  className="flex-1 min-w-0 px-4 py-3 rounded-xl bg-muted border border-border font-mono"
                />
                <button onClick={() => setShowScan(true)} aria-label="สแกน QR" className="px-3 rounded-xl bg-accent/10 text-accent">
                  <QrCode className="w-5 h-5" />
                </button>
              </div>
              {form.code && !DEVICE_CODE.test(form.code) && (
                <p className="text-xs text-destructive mt-1">รูปแบบต้องเป็น SBX- ตามด้วยตัวเลข 4 หลัก</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm font-medium text-foreground">
                ชนิด
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as LinkedDevice['type'] })}
                  className="mt-2 w-full px-3 py-3 rounded-xl bg-muted border border-border text-sm"
                >
                  {TYPES.map((t) => (
                    <option key={t} value={t}>{TYPE_LABEL[t]}</option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-medium text-foreground">
                ผูกกับกระถาง
                <select
                  value={form.potId}
                  onChange={(e) => setForm({ ...form, potId: e.target.value })}
                  className="mt-2 w-full px-3 py-3 rounded-xl bg-muted border border-border text-sm"
                >
                  <option value="">ยังไม่ผูก</option>
                  {farm.pots.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </label>
            </div>

            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="ชื่อเรียก (ไม่บังคับ)"
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border"
            />

            <button onClick={register} className="w-full btn-gradient">ลงทะเบียน</button>
          </div>
        </div>
      )}

      <QRScannerModal
        isOpen={showScan}
        onClose={() => setShowScan(false)}
        mode="device"
        onScanComplete={(code) => {
          setForm((f) => ({ ...f, code }));
          setShowScan(false);
        }}
      />
    </div>
  );
};

export default DevicesScreen;
