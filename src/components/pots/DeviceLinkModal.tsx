import { Check, Smartphone, X } from 'lucide-react';
import type { Pot, LinkedDevice } from '@/types';
import { useFarm } from '@/hooks/useFarm';

interface DeviceLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  pot: Pot;
  onToggleDevice: (device: LinkedDevice) => void;
}

const DeviceLinkModal = ({ isOpen, onClose, pot, onToggleDevice }: DeviceLinkModalProps) => {
  const { farm } = useFarm();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up max-h-[85vh] overflow-hidden flex flex-col">
        <div className="pt-3 pb-2">
          <div className="w-12 h-1.5 bg-muted rounded-full mx-auto" />
        </div>

        <div className="flex items-center justify-between px-5 pb-4 border-b border-border">
          <div>
            <h2 className="text-lg font-bold text-foreground">เชื่อมต่อ IoT Devices</h2>
            <p className="text-sm text-muted-foreground">
              {pot.name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          <p className="text-sm text-muted-foreground mb-4">
            เลือก Devices ที่ต้องการเชื่อมต่อกับ Pot นี้ (สามารถเลือกได้หลายตัว)
          </p>

          {farm.devices.length === 0 && (
            <p className="text-sm text-muted-foreground">ยังไม่มีอุปกรณ์ ลงทะเบียนได้ที่หน้า จัดการอุปกรณ์</p>
          )}
          {farm.devices.map((device) => {
            const isLinked = pot.linkedDevices?.some(d => d.id === device.id);
            return (
              <button
                key={device.id}
                onClick={() => onToggleDevice(device)}
                className={`w-full flex items-center gap-3 p-4 rounded-xl transition-all ${
                  isLinked
                    ? 'bg-primary/10 border-2 border-primary'
                    : 'bg-muted/50 border-2 border-transparent hover:bg-muted'
                }`}
              >
                <div className={`p-2 rounded-lg ${isLinked ? 'bg-primary/20' : 'bg-muted'}`}>
                  <Smartphone className={`w-5 h-5 ${isLinked ? 'text-primary' : 'text-muted-foreground'}`} />
                </div>
                <div className="flex-1 text-left">
                  <p className={`font-medium ${isLinked ? 'text-primary' : 'text-foreground'}`}>
                    {device.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{device.type} · {device.code}{device.potId && device.potId !== pot.id ? ` · ผูกกับ ${farm.pots.find((p) => p.id === device.potId)?.name ?? 'กระถางอื่น'}` : ''}</p>
                </div>
                {isLinked && (
                  <Check className="w-5 h-5 text-primary" />
                )}
              </button>
            );
          })}
        </div>

        <div className="p-5 border-t border-border">
          <button
            onClick={onClose}
            className="w-full btn-gradient flex items-center justify-center gap-2"
          >
            <Check className="w-5 h-5" />
            บันทึก ({pot.linkedDevices?.length || 0} devices)
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeviceLinkModal;
