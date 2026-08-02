interface StatCardProps {
  icon: string;
  label: string;
  value: string;
  color?: 'primary' | 'alert' | 'muted';
  delay?: number;
}

const StatCard = ({ icon, label, value, color = 'primary', delay = 0 }: StatCardProps) => {
  const colorClasses = {
    primary: 'text-primary',
    alert: 'text-alert',
    muted: 'text-muted-foreground',
  };

  return (
    <div
      className="glass-card p-4 flex items-center gap-3 opacity-0 animate-fade-in"
      style={{ animationDelay: `${delay}ms` }}
    >
      <span className="text-2xl">{icon}</span>
      <div className="flex-1">
        <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
        <p className={`text-lg font-bold font-mono ${colorClasses[color]}`}>{value}</p>
      </div>
    </div>
  );
};

export default StatCard;
