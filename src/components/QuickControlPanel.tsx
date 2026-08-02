import { useState } from 'react';
import { Droplets, CloudDrizzle, Wind, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

type ControlAction = 'water_all' | 'misting' | 'fan';

interface QuickControlPanelProps {
  potName: string;
  deviceId?: string;
}

const controls: Array<{
  action: ControlAction;
  label: string;
  detail: string;
  icon: typeof Droplets;
  colorClass: string;
}> = [
  {
    action: 'water_all',
    label: 'รดน้ำ',
    detail: 'เปิดปั๊ม 30 วินาที',
    icon: Droplets,
    colorClass: 'bg-primary/10 text-primary',
  },
  {
    action: 'misting',
    label: 'พ่นหมอก',
    detail: 'เปิด 60 วินาที',
    icon: CloudDrizzle,
    colorClass: 'bg-accent/10 text-accent',
  },
  {
    action: 'fan',
    label: 'พัดลม',
    detail: 'ระบายอากาศ',
    icon: Wind,
    colorClass: 'bg-harvest/10 text-harvest',
  },
];

const QuickControlPanel = ({ potName, deviceId }: QuickControlPanelProps) => {
  const [pending, setPending] = useState<ControlAction | null>(null);

  const sendCommand = async (action: ControlAction, label: string) => {
    if (pending) return;
    setPending(action);

    try {
      const { data, error } = await supabase.functions.invoke('iot-command', {
        body: {
          command: action,
          deviceId: deviceId ?? 'all',
          recipe: action === 'fan' ? { fanSpeed: 100 } : undefined,
        },
      });

      if (error) throw error;

      toast.success(`ส่งคำสั่ง "${label}" แล้ว`, {
        description: data?.simulated
          ? `โหมดจำลอง ยังไม่ได้ต่อกับอุปกรณ์จริงของ ${potName}`
          : `อุปกรณ์ของ ${potName} รับคำสั่งแล้ว`,
      });
    } catch (err) {
      console.error('iot-command failed', err);
      toast.error('ส่งคำสั่งไม่สำเร็จ', {
        description: 'ตรวจสอบการเชื่อมต่อแล้วลองใหม่อีกครั้ง',
      });
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="premium-card p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-foreground">สั่งงานอุปกรณ์</h3>
        <span className="text-xs text-muted-foreground">เปิดทันทีแบบครั้งเดียว</span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {controls.map(({ action, label, detail, icon: Icon, colorClass }) => (
          <button
            key={action}
            onClick={() => sendCommand(action, label)}
            disabled={pending !== null}
            className="flex flex-col items-center gap-2 p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors active:scale-95 disabled:opacity-50"
          >
            <div className={`p-2 rounded-lg ${colorClass}`}>
              {pending === action ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Icon className="w-5 h-5" />
              )}
            </div>
            <div className="text-center">
              <p className="text-xs font-medium text-foreground">{label}</p>
              <p className="text-[10px] text-muted-foreground">{detail}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickControlPanel;
