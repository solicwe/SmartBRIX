import { Check, Edit2, GripVertical, Link2, Smartphone, Trash2, X } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Pot, PotStatus } from '@/types';
import { getStatusConfig, getStatusColor } from '@/types';
import CropMark from '@/components/CropMark';

interface SortablePotItemProps {
  pot: Pot;
  isEditMode: boolean;
  isEditing: boolean;
  editingName: string;
  onStartEdit: (pot: Pot) => void;
  onSaveEdit: (potId: string) => void;
  onCancelEdit: () => void;
  onDelete: (potId: string) => void;
  onSelect: (potId: string) => void;
  onEditingNameChange: (name: string) => void;
  onLinkDevices: (pot: Pot) => void;
}

const SortablePotItem = ({
  pot,
  isEditMode,
  isEditing,
  editingName,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onDelete,
  onSelect,
  onEditingNameChange,
  onLinkDevices,
}: SortablePotItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: pot.id,
    transition: {
      duration: 200,
      easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.8 : 1,
    zIndex: isDragging ? 100 : 1,
    scale: isDragging ? 1.02 : 1,
  };

  const sparklineData = pot.moistureHistory.map((value, i) => ({ value, index: i }));
  const statusConfig = getStatusConfig(pot.status);
  const lineColor = getStatusColor(pot.status);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`w-full premium-card p-4 transition-all duration-200 ${
        isEditMode ? 'border-dashed border-2 border-primary/30' : ''
      } ${isDragging ? 'shadow-xl ring-2 ring-primary/50 bg-card' : ''}`}
    >
      <div className="flex items-center gap-3">
        {/* Drag Handle (Edit Mode) */}
        {isEditMode && (
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing text-muted-foreground touch-none p-1 -m-1 rounded-lg hover:bg-muted/50 active:bg-primary/10 transition-colors"
          >
            <GripVertical className="w-5 h-5" />
          </div>
        )}

        {/* Icon */}
        <div
          className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/10 flex items-center justify-center text-2xl flex-shrink-0 cursor-pointer"
          onClick={() => !isEditMode && onSelect(pot.id)}
        >
          <CropMark crop={pot.icon} size="md" />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={editingName}
                onChange={(e) => onEditingNameChange(e.target.value)}
                className="flex-1 px-2 py-1 rounded-lg bg-muted border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onSaveEdit(pot.id);
                  if (e.key === 'Escape') onCancelEdit();
                }}
              />
              <button
                onClick={() => onSaveEdit(pot.id)}
                className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                onClick={onCancelEdit}
                className="p-1.5 rounded-lg bg-muted text-muted-foreground hover:bg-muted/80"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 mb-1">
                <h3
                  className="font-semibold text-foreground truncate cursor-pointer"
                  onClick={() => !isEditMode && onSelect(pot.id)}
                >
                  {pot.name}
                </h3>
                {!isEditMode && (
                  <span className={`status-badge ${statusConfig.className}`}>
                    {statusConfig.label}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <p className="text-xs text-muted-foreground">{pot.type}</p>
                {pot.linkedDevices && pot.linkedDevices.length > 0 && (
                  <span className="flex items-center gap-0.5 text-xs text-primary">
                    <Smartphone className="w-3 h-3" />
                    {pot.linkedDevices.length}
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Actions (Edit Mode) or Sparkline */}
        {isEditMode && !isEditing ? (
          <div className="flex items-center gap-1">
            <button
              onClick={() => onLinkDevices(pot)}
              className="p-2 rounded-lg bg-accent/10 hover:bg-accent/20 transition-colors"
              title="เชื่อม Device"
            >
              <Link2 className="w-4 h-4 text-accent" />
            </button>
            <button
              onClick={() => onStartEdit(pot)}
              className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
              title="แก้ไขชื่อ"
            >
              <Edit2 className="w-4 h-4 text-muted-foreground" />
            </button>
            <button
              onClick={() => onDelete(pot.id)}
              className="p-2 rounded-lg bg-destructive/10 hover:bg-destructive/20 transition-colors"
              title="ลบ"
            >
              <Trash2 className="w-4 h-4 text-destructive" />
            </button>
          </div>
        ) : !isEditMode && (
          <div
            className="sparkline-container flex-shrink-0 cursor-pointer"
            onClick={() => onSelect(pot.id)}
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sparklineData}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={lineColor}
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default SortablePotItem;
