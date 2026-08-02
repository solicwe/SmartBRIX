import { useState } from 'react';
import { Check, Edit2, Plus, Trash2, X } from 'lucide-react';
import type { Pot, PotGroup } from '@/types';
import { groupIcons } from '@/data/mockData';
import CropMark from '@/components/CropMark';

interface NewGroupData {
  name: string;
  icon: string;
}

interface GroupManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  groups: PotGroup[];
  pots: Pot[];
  newGroup: NewGroupData;
  onNewGroupChange: (group: NewGroupData) => void;
  onAddGroup: () => void;
  onDeleteGroup: (groupId: string) => void;
  onUpdateGroup: (groupId: string, name: string, icon: string) => void;
}

const GroupManagementModal = ({
  isOpen,
  onClose,
  groups,
  pots,
  newGroup,
  onNewGroupChange,
  onAddGroup,
  onDeleteGroup,
  onUpdateGroup,
}: GroupManagementModalProps) => {
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingIcon, setEditingIcon] = useState('');

  if (!isOpen) return null;

  const handleStartEdit = (group: PotGroup) => {
    setEditingGroupId(group.id);
    setEditingName(group.name);
    setEditingIcon(group.icon);
  };

  const handleSaveEdit = () => {
    if (editingGroupId && editingName.trim()) {
      onUpdateGroup(editingGroupId, editingName.trim(), editingIcon);
      setEditingGroupId(null);
      setEditingName('');
      setEditingIcon('');
    }
  };

  const handleCancelEdit = () => {
    setEditingGroupId(null);
    setEditingName('');
    setEditingIcon('');
  };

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
            <h2 className="text-lg font-bold text-foreground">จัดการกลุ่ม / โซน</h2>
            <p className="text-sm text-muted-foreground">สร้าง แก้ไข หรือลบกลุ่ม</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Add New Group */}
          <div className="premium-card p-4 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">สร้างกลุ่มใหม่</h3>

            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">เลือกไอคอน</label>
              <div className="flex gap-2 flex-wrap">
                {groupIcons.map((icon) => (
                  <button
                    key={icon}
                    onClick={() => onNewGroupChange({ ...newGroup, icon })}
                    className={`p-1.5 rounded-lg transition-all ${
                      newGroup.icon === icon
                        ? 'ring-2 ring-primary'
                        : 'hover:bg-muted'
                    }`}
                  >
                    <CropMark crop={icon} size="sm" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newGroup.name}
                onChange={(e) => onNewGroupChange({ ...newGroup, name: e.target.value })}
                placeholder="ชื่อกลุ่ม เช่น Greenhouse A"
                className="flex-1 px-4 py-3 rounded-xl bg-muted border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <button
                onClick={onAddGroup}
                className="px-4 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Existing Groups */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">กลุ่มที่มีอยู่</h3>
            {groups.map((group) => {
              const potsCount = pots.filter(p => p.group === group.name).length;
              const isEditing = editingGroupId === group.id;

              return (
                <div key={group.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                  {isEditing ? (
                    <>
                      {/* Icon Selector */}
                      <div className="relative">
                        <button
                          className="text-2xl p-1 rounded-lg bg-primary/10 ring-2 ring-primary"
                          onClick={() => {
                            const currentIndex = groupIcons.indexOf(editingIcon);
                            const nextIndex = (currentIndex + 1) % groupIcons.length;
                            setEditingIcon(groupIcons[nextIndex]);
                          }}
                        >
                          {editingIcon}
                        </button>
                      </div>
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-lg bg-muted border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveEdit();
                          if (e.key === 'Escape') handleCancelEdit();
                        }}
                      />
                      <button
                        onClick={handleSaveEdit}
                        className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="p-2 rounded-lg bg-muted text-muted-foreground hover:bg-muted/80 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <CropMark crop={group.icon} size="sm" />
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{group.name}</p>
                        <p className="text-xs text-muted-foreground">{potsCount} pots</p>
                      </div>
                      <button
                        onClick={() => handleStartEdit(group)}
                        className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
                        title="แก้ไข"
                      >
                        <Edit2 className="w-4 h-4 text-muted-foreground" />
                      </button>
                      {potsCount === 0 && (
                        <button
                          onClick={() => onDeleteGroup(group.id)}
                          className="p-2 rounded-lg bg-destructive/10 hover:bg-destructive/20 transition-colors"
                          title="ลบ"
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-5 border-t border-border">
          <button
            onClick={onClose}
            className="w-full btn-gradient"
          >
            เสร็จสิ้น
          </button>
        </div>
      </div>
    </div>
  );
};

export default GroupManagementModal;
