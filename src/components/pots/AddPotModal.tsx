import { Plus, X } from 'lucide-react';
import type { PotGroup } from '@/types';
import { plantTypes } from '@/data/mockData';
import CropMark from '@/components/CropMark';

interface NewPotData {
  name: string;
  type: string;
  icon: string;
  group: string;
}

interface AddPotModalProps {
  isOpen: boolean;
  onClose: () => void;
  groups: PotGroup[];
  newPot: NewPotData;
  onNewPotChange: (pot: NewPotData) => void;
  onAddPot: () => void;
}

const AddPotModal = ({
  isOpen,
  onClose,
  groups,
  newPot,
  onNewPotChange,
  onAddPot
}: AddPotModalProps) => {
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
            <h2 className="text-lg font-bold text-foreground">เพิ่ม Pot ใหม่</h2>
            <p className="text-sm text-muted-foreground">กรอกข้อมูลพืชที่ต้องการปลูก</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Plant Icon Selection */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">เลือกประเภทพืช</label>
            <div className="grid grid-cols-6 gap-2">
              {plantTypes.map((plant) => (
                <button
                  key={plant.icon}
                  onClick={() => onNewPotChange({ ...newPot, icon: plant.icon, type: plant.types[0] })}
                  className={`p-3 rounded-xl text-2xl transition-all ${
                    newPot.icon === plant.icon
                      ? 'bg-primary/20 ring-2 ring-primary'
                      : 'bg-muted hover:bg-muted/80'
                  }`}
                >
                  <CropMark crop={plant.icon} size="md" />
                </button>
              ))}
            </div>
          </div>

          {/* Plant Type Dropdown */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">สายพันธุ์</label>
            <select
              value={newPot.type}
              onChange={(e) => onNewPotChange({ ...newPot, type: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">เลือกสายพันธุ์</option>
              {plantTypes
                .find(p => p.icon === newPot.icon)
                ?.types.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
            </select>
          </div>

          {/* Pot Name */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">ชื่อ Pot</label>
            <input
              type="text"
              value={newPot.name}
              onChange={(e) => onNewPotChange({ ...newPot, name: e.target.value })}
              placeholder="เช่น Melon #04"
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Group */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">กลุ่ม / โซน</label>
            <select
              value={newPot.group}
              onChange={(e) => onNewPotChange({ ...newPot, group: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">เลือกกลุ่ม</option>
              {groups.map((g) => (
                <option key={g.id} value={g.name}>{g.name}</option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground">หรือพิมพ์ชื่อใหม่เพื่อสร้างกลุ่มใหม่</p>
            <input
              type="text"
              value={newPot.group}
              onChange={(e) => onNewPotChange({ ...newPot, group: e.target.value })}
              placeholder="พิมพ์ชื่อกลุ่มใหม่..."
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div className="p-5 border-t border-border">
          <button
            onClick={onAddPot}
            className="w-full btn-gradient flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            เพิ่ม Pot
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddPotModal;
