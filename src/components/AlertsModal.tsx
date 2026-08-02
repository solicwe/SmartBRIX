import { X, Droplets, AlertTriangle, Sparkles, ChevronRight } from 'lucide-react';

interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'success';
  title: string;
  potName: string;
  potId: string;
  icon: 'water' | 'nutrient' | 'harvest';
  time: string;
}

interface AlertsModalProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: Alert[];
  onAlertClick: (potId: string) => void;
}

const AlertsModal = ({ isOpen, onClose, alerts, onAlertClick }: AlertsModalProps) => {
  if (!isOpen) return null;

  const getIcon = (icon: string) => {
    switch (icon) {
      case 'water':
        return <Droplets className="w-5 h-5" />;
      case 'nutrient':
        return <AlertTriangle className="w-5 h-5" />;
      case 'harvest':
        return <Sparkles className="w-5 h-5" />;
      default:
        return <AlertTriangle className="w-5 h-5" />;
    }
  };

  const getTypeStyles = (type: string) => {
    switch (type) {
      case 'critical':
        return 'bg-destructive/10 border-destructive/20 text-destructive';
      case 'warning':
        return 'bg-alert/10 border-alert/20 text-alert';
      case 'success':
        return 'bg-primary/10 border-primary/20 text-primary';
      default:
        return 'bg-muted border-border text-muted-foreground';
    }
  };

  const handleAlertClick = (potId: string) => {
    onAlertClick(potId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up p-5 pb-8 max-h-[80vh] overflow-y-auto">
        {/* Handle */}
        <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-4" />

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-foreground">All Alerts</h2>
            <p className="text-sm text-muted-foreground">{alerts.length} active alerts</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Alerts List */}
        <div className="space-y-3">
          {alerts.map((alert, index) => (
            <button
              key={alert.id}
              onClick={() => handleAlertClick(alert.potId)}
              className={`w-full p-4 rounded-xl border transition-all text-left hover:shadow-soft-md opacity-0 animate-fade-in ${getTypeStyles(alert.type)}`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-white/60">
                  {getIcon(alert.icon)}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-foreground">{alert.title}</p>
                  <p className="text-sm text-muted-foreground">{alert.potName}</p>
                  <p className="text-xs text-muted-foreground mt-1">{alert.time}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AlertsModal;
