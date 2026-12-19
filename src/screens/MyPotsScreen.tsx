import { useState, useMemo } from 'react';
import { Plus, Check, Settings, FolderPlus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

import type { Pot, PotGroup, LinkedDevice } from '@/types';
import { useFarm } from '@/hooks/useFarm';
import { useAuth } from '@/hooks/useAuth';
import { addPot, devicesFor, updateDevice, type FarmPot } from '@/lib/backend/farm';
import SortablePotItem from '@/components/pots/SortablePotItem';
import AddPotModal from '@/components/pots/AddPotModal';
import GroupManagementModal from '@/components/pots/GroupManagementModal';
import DeviceLinkModal from '@/components/pots/DeviceLinkModal';
import CropMark from '@/components/CropMark';

interface MyPotsScreenProps {
  onSelectPot: (potId: string) => void;
}

const MyPotsScreen = ({ onSelectPot }: MyPotsScreenProps) => {
  const { farm, update } = useFarm();
  const { user } = useAuth();
  // Linked devices come from the device list, so the count on each card is the
  // same one the device screen shows.
  const pots: Pot[] = useMemo(
    () => farm.pots.map((p) => ({ ...p, linkedDevices: devicesFor(farm, p.id) })),
    [farm],
  );
  const groups = farm.groups;
  const setPots = (next: Pot[]) => {
    const byId = new Map(farm.pots.map((p) => [p.id, p]));
    update((f) => ({
      ...f,
      pots: next.map(({ linkedDevices: _ignored, ...p }) => ({ ...(byId.get(p.id) as FarmPot), ...p })),
    }));
  };
  const setGroups = (next: PotGroup[]) => update((f) => ({ ...f, groups: next }));
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingPotId, setEditingPotId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [showDeviceLinkModal, setShowDeviceLinkModal] = useState(false);
  const [selectedPotForDevices, setSelectedPotForDevices] = useState<Pot | null>(null);

  // Form states
  const [newGroup, setNewGroup] = useState({ name: '', icon: 'other' });
  const [newPot, setNewPot] = useState({
    name: '',
    type: '',
    icon: 'melon',
    group: '',
  });

  // Drag state for visual feedback
  const [activeDragId, setActiveDragId] = useState<string | null>(null);

  // Enhanced sensors for both desktop and mobile
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        delay: 150,
        tolerance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const groupNames = useMemo(() => groups.map(g => g.name), [groups]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent, groupName: string) => {
    const { active, over } = event;
    setActiveDragId(null);

    if (over && active.id !== over.id) {
      const groupPots = pots.filter(p => p.group === groupName);
      const otherPots = pots.filter(p => p.group !== groupName);

      const oldIndex = groupPots.findIndex(p => p.id === active.id);
      const newIndex = groupPots.findIndex(p => p.id === over.id);

      const reorderedGroupPots = arrayMove(groupPots, oldIndex, newIndex);
      setPots([...otherPots, ...reorderedGroupPots]);
      toast.success('จัดลำดับใหม่เรียบร้อย');
    }
  };

  const handleStartEdit = (pot: Pot) => {
    setEditingPotId(pot.id);
    setEditingName(pot.name);
  };

  const handleSaveEdit = (potId: string) => {
    if (editingName.trim()) {
      setPots(pots.map(p => p.id === potId ? { ...p, name: editingName.trim() } : p));
      toast.success('บันทึกชื่อเรียบร้อย');
    }
    setEditingPotId(null);
    setEditingName('');
  };

  const handleCancelEdit = () => {
    setEditingPotId(null);
    setEditingName('');
  };

  const handleDeletePot = (potId: string) => {
    const pot = pots.find(p => p.id === potId);
    setPots(pots.filter(p => p.id !== potId));
    toast.success(`ลบ ${pot?.name} เรียบร้อย`);
  };

  const handleAddPot = () => {
    if (!newPot.name.trim() || !newPot.type || !newPot.group.trim()) {
      toast.error('กรุณากรอกข้อมูลให้ครบ');
      return;
    }

    let added: string;
    try {
      const next = update((f) => addPot(f, user?.plan === 'pro' ? 'pro' : 'free', {
        name: newPot.name.trim(),
        type: newPot.type,
        icon: newPot.icon,
        group: newPot.group.trim(),
      }));
      added = next.pots[next.pots.length - 1].name;
    } catch (err) {
      toast.error((err as Error).message);
      return;
    }

    setShowAddModal(false);
    setNewPot({ name: '', type: '', icon: 'melon', group: '' });
    toast.success(`เพิ่ม ${added} เรียบร้อย`);
  };

  const handleAddGroup = () => {
    if (!newGroup.name.trim()) {
      toast.error('กรุณาใส่ชื่อกลุ่ม');
      return;
    }

    if (groupNames.includes(newGroup.name.trim())) {
      toast.error('ชื่อกลุ่มนี้มีอยู่แล้ว');
      return;
    }

    const newGroupData: PotGroup = {
      id: `group-${Date.now()}`,
      name: newGroup.name.trim(),
      icon: newGroup.icon,
    };

    setGroups([...groups, newGroupData]);
    setNewGroup({ name: '', icon: 'other' });
    toast.success(`สร้างกลุ่ม "${newGroupData.name}" เรียบร้อย`);
  };

  const handleDeleteGroup = (groupId: string) => {
    const group = groups.find(g => g.id === groupId);
    if (!group) return;

    const potsInGroup = pots.filter(p => p.group === group.name);
    if (potsInGroup.length > 0) {
      toast.error(`ไม่สามารถลบได้ มี ${potsInGroup.length} pot อยู่ในกลุ่มนี้`);
      return;
    }

    setGroups(groups.filter(g => g.id !== groupId));
    toast.success(`ลบกลุ่ม "${group.name}" เรียบร้อย`);
  };

  const handleUpdateGroup = (groupId: string, newName: string, newIcon: string) => {
    const group = groups.find(g => g.id === groupId);
    if (!group) return;

    const oldName = group.name;

    // Update the group
    setGroups(groups.map(g =>
      g.id === groupId ? { ...g, name: newName, icon: newIcon } : g
    ));

    // Update all pots in this group
    if (oldName !== newName) {
      setPots(pots.map(p =>
        p.group === oldName ? { ...p, group: newName } : p
      ));
    }

    toast.success(`อัปเดตกลุ่ม "${newName}" เรียบร้อย`);
  };

  const handleLinkDevices = (pot: Pot) => {
    setSelectedPotForDevices(pot);
    setShowDeviceLinkModal(true);
  };

  const handleToggleDevice = (device: LinkedDevice) => {
    if (!selectedPotForDevices) return;
    const potId = selectedPotForDevices.id;
    const current = farm.devices.find((d) => d.id === device.id);
    const next = update((f) => updateDevice(f, device.id, { potId: current?.potId === potId ? null : potId }));
    setSelectedPotForDevices({ ...selectedPotForDevices, linkedDevices: devicesFor(next, potId) });
  };

  // Get all groups including those with pots
  const activeGroups = useMemo(() => {
    return groups;
  }, [groups]);

  return (
    <div className="flex flex-col min-h-screen pb-24">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-4">
        <h1 className="text-xl font-bold text-foreground">กระถางของฉัน</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsEditMode(!isEditMode)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              isEditMode
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {isEditMode ? (
              <>
                <Check className="w-4 h-4 inline mr-1" />
                เสร็จสิ้น
              </>
            ) : (
              <>
                <Settings className="w-4 h-4 inline mr-1" />
                จัดการ
              </>
            )}
          </button>
          <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            {pots.length} กระถาง
          </span>
        </div>
      </header>

      {/* Edit Mode Actions */}
      {isEditMode && (
        <div className="px-5 mb-4 flex gap-2">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex-1 btn-gradient flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            เพิ่มกระถาง
          </button>
          <button
            onClick={() => setShowGroupModal(true)}
            className="flex-1 bg-accent/10 text-accent font-medium py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-accent/20 transition-colors"
          >
            <FolderPlus className="w-5 h-5" />
            จัดการกลุ่ม
          </button>
        </div>
      )}

      {/* Groups */}
      <div className="px-5 space-y-6 pb-6">
        {activeGroups.map((group) => {
          const groupPots = pots.filter(p => p.group === group.name);
          if (groupPots.length === 0 && !isEditMode) return null;

          return (
            <section key={group.id} className="space-y-3">
              <div className="group-header">
                <CropMark crop={group.icon} size="sm" />
                <div className="flex-1">
                  <h2 className="font-semibold text-foreground">{group.name}</h2>
                  <p className="text-xs text-muted-foreground">
                    {groupPots.length} pots
                  </p>
                </div>
                {isEditMode && groupPots.length === 0 && (
                  <button
                    onClick={() => handleDeleteGroup(group.id)}
                    className="p-2 rounded-lg bg-destructive/10 hover:bg-destructive/20 transition-colors"
                    title="ลบกลุ่ม"
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </button>
                )}
              </div>

              {isEditMode ? (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragStart={handleDragStart}
                  onDragEnd={(e) => handleDragEnd(e, group.name)}
                >
                  <SortableContext
                    items={groupPots.map(p => p.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-3">
                      {groupPots.map((pot) => (
                        <SortablePotItem
                          key={pot.id}
                          pot={pot}
                          isEditMode={isEditMode}
                          isEditing={editingPotId === pot.id}
                          editingName={editingName}
                          onStartEdit={handleStartEdit}
                          onSaveEdit={handleSaveEdit}
                          onCancelEdit={handleCancelEdit}
                          onDelete={handleDeletePot}
                          onSelect={onSelectPot}
                          onEditingNameChange={setEditingName}
                          onLinkDevices={handleLinkDevices}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              ) : (
                <div className="space-y-3">
                  {groupPots.map((pot) => (
                    <SortablePotItem
                      key={pot.id}
                      pot={pot}
                      isEditMode={false}
                      isEditing={false}
                      editingName=""
                      onStartEdit={() => {}}
                      onSaveEdit={() => {}}
                      onCancelEdit={() => {}}
                      onDelete={() => {}}
                      onSelect={onSelectPot}
                      onEditingNameChange={() => {}}
                      onLinkDevices={() => {}}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Modals */}
      <AddPotModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        groups={groups}
        newPot={newPot}
        onNewPotChange={setNewPot}
        onAddPot={handleAddPot}
      />

      <GroupManagementModal
        isOpen={showGroupModal}
        onClose={() => setShowGroupModal(false)}
        groups={groups}
        pots={pots}
        newGroup={newGroup}
        onNewGroupChange={setNewGroup}
        onAddGroup={handleAddGroup}
        onDeleteGroup={handleDeleteGroup}
        onUpdateGroup={handleUpdateGroup}
      />

      {selectedPotForDevices && (
        <DeviceLinkModal
          isOpen={showDeviceLinkModal}
          onClose={() => setShowDeviceLinkModal(false)}
          pot={selectedPotForDevices}
          onToggleDevice={handleToggleDevice}
        />
      )}
    </div>
  );
};

export default MyPotsScreen;
