import { Wifi } from 'lucide-react';

interface HeaderProps {
  title: string;
  isOnline?: boolean;
}

const Header = ({ title, isOnline = true }: HeaderProps) => {
  return (
    <header className="flex items-center justify-between px-5 py-4">
      <h1 className="text-lg font-semibold text-foreground">{title}</h1>
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
        isOnline
          ? 'bg-primary/10 text-primary'
          : 'bg-muted text-muted-foreground'
      }`}>
        <span className={`w-2 h-2 rounded-full ${
          isOnline ? 'bg-primary status-pulse' : 'bg-muted-foreground'
        }`} />
        <Wifi className="w-3.5 h-3.5" />
        <span>{isOnline ? 'Online' : 'Offline'}</span>
      </div>
    </header>
  );
};

export default Header;
