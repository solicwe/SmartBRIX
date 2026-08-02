import { useState, useEffect } from 'react';
import { X, Camera, Scan, Check, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanComplete: (potId: string) => void;
}

const QRScannerModal = ({ isOpen, onClose, onScanComplete }: QRScannerModalProps) => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      // Auto-start scanning
      handleStartScan();
    }
    return () => {
      setScanResult(null);
      setError(null);
      setIsScanning(false);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleStartScan = () => {
    setIsScanning(true);
    setError(null);

    // Simulate scanning process
    setTimeout(() => {
      // Random success/fail for demo
      const success = Math.random() > 0.2;

      if (success) {
        const mockPotId = 'melon-1';
        setScanResult(mockPotId);
        setIsScanning(false);
        toast.success('สแกนสำเร็จ!', {
          description: 'พบ: เมลอน #01',
        });
      } else {
        setError('ไม่พบ QR Code กรุณาลองใหม่');
        setIsScanning(false);
      }
    }, 2000);
  };

  const handleNavigate = () => {
    if (scanResult) {
      onScanComplete(scanResult);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/90 animate-fade-in"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md mx-4 animate-scale-in">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
        >
          <X className="w-6 h-6 text-white" />
        </button>

        {/* Scanner Frame */}
        <div className="bg-card rounded-3xl overflow-hidden">
          {/* Camera View */}
          <div className="relative aspect-square bg-black flex items-center justify-center">
            {/* Scanning Animation */}
            {isScanning && (
              <>
                <div className="absolute inset-8 border-2 border-primary rounded-2xl" />
                <div className="absolute inset-8 overflow-hidden rounded-2xl">
                  <div className="absolute inset-x-0 h-0.5 bg-primary animate-scan-line" />
                </div>
                <div className="absolute top-8 left-8 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-lg" />
                <div className="absolute top-8 right-8 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-lg" />
                <div className="absolute bottom-8 left-8 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-lg" />
                <div className="absolute bottom-8 right-8 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-lg" />
              </>
            )}

            {/* Center Icon */}
            <div className={`p-6 rounded-full ${
              scanResult ? 'bg-primary/20' : error ? 'bg-alert/20' : 'bg-white/10'
            }`}>
              {isScanning && <Scan className="w-16 h-16 text-primary animate-pulse" />}
              {scanResult && <Check className="w-16 h-16 text-primary" />}
              {error && <AlertCircle className="w-16 h-16 text-alert" />}
              {!isScanning && !scanResult && !error && (
                <Camera className="w-16 h-16 text-white/50" />
              )}
            </div>

            {/* Status Text */}
            <div className="absolute bottom-4 inset-x-4 text-center">
              <p className={`font-medium ${
                scanResult ? 'text-primary' : error ? 'text-alert' : 'text-white'
              }`}>
                {isScanning && 'กำลังสแกน...'}
                {scanResult && 'พบกระถาง!'}
                {error && error}
                {!isScanning && !scanResult && !error && 'แตะเพื่อเริ่มสแกน'}
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="p-5 space-y-4">
            <div className="text-center">
              <h2 className="text-lg font-bold text-foreground">สแกน QR Code กระถาง</h2>
              <p className="text-sm text-muted-foreground mt-1">
                เล็งกล้องไปที่ QR Code บนกระถางเพื่อเข้าถึงข้อมูลทันที
              </p>
            </div>

            {scanResult && (
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                <div className="flex items-center gap-3">
                  <div>
                    <p className="font-semibold text-foreground">เมลอน #01</p>
                    <p className="text-xs text-muted-foreground">Honeydew Melon • โซน A</p>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              {!scanResult ? (
                <button
                  onClick={handleStartScan}
                  disabled={isScanning}
                  className={`flex-1 py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all ${
                    isScanning
                      ? 'bg-muted text-muted-foreground cursor-not-allowed'
                      : 'btn-gradient'
                  }`}
                >
                  <Scan className="w-5 h-5" />
                  {isScanning ? 'กำลังสแกน...' : 'สแกนใหม่'}
                </button>
              ) : (
                <>
                  <button
                    onClick={handleStartScan}
                    className="flex-1 py-3 rounded-xl font-medium border-2 border-primary text-primary hover:bg-primary/5 transition-colors"
                  >
                    สแกนใหม่
                  </button>
                  <button
                    onClick={handleNavigate}
                    className="flex-1 py-3 rounded-xl font-medium btn-gradient"
                  >
                    ดูรายละเอียด
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes scan-line {
          0% { top: 0; }
          50% { top: 100%; }
          51% { top: 0; }
          100% { top: 100%; }
        }
        .animate-scan-line {
          animation: scan-line 2s ease-in-out infinite;
        }
        @keyframes scale-in {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-scale-in {
          animation: scale-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

export default QRScannerModal;
