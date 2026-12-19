import { useState, useEffect } from 'react';
import { Bell, Scan, Settings } from 'lucide-react';
import NotificationsModal from '@/components/NotificationsModal';
import QRScannerModal from '@/components/QRScannerModal';
import { useNotifications } from '@/hooks/useNotifications';

interface HomeHeaderProps {
  handle: string;
  onNavigateToPot?: (potId: string) => void;
  onOpenSettings?: () => void;
}

const HomeHeader = ({ handle, onNavigateToPot, onOpenSettings }: HomeHeaderProps) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const { unreadCount } = useNotifications();

  const handleScanComplete = (potId: string) => {
    setShowQRScanner(false);
    if (onNavigateToPot) {
      onNavigateToPot(potId);
    }
  };

  return (
    <>
      <header className="flex items-center justify-between px-5 py-4">
        <div>
          <p className="text-sm text-muted-foreground">ยินดีต้อนรับสู่</p>
          <h1 className="text-xl font-bold text-foreground">@{handle}</h1>
        </div>
        <div className="flex items-center gap-2">
          {/* QR Scanner */}
          <button
            onClick={() => setShowQRScanner(true)}
            className="p-2.5 rounded-xl bg-card shadow-soft-md hover:shadow-soft-lg transition-shadow active:scale-95"
          >
            <Scan className="w-5 h-5 text-foreground" />
          </button>

          {/* Notifications */}
          <button
            onClick={() => setShowNotifications(true)}
            className="relative p-2.5 rounded-xl bg-card shadow-soft-md hover:shadow-soft-lg transition-shadow active:scale-95"
          >
            <Bell className="w-5 h-5 text-foreground" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-white text-xs font-bold flex items-center justify-center animate-pulse">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <NotificationsModal
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
      />

      <QRScannerModal
        isOpen={showQRScanner}
        onClose={() => setShowQRScanner(false)}
        onScanComplete={handleScanComplete}
      />
    </>
  );
};

export default HomeHeader;
