import { useEffect, useRef, useState } from 'react';
import { X, Camera } from 'lucide-react';
import { toast } from 'sonner';
import { useFarm } from '@/hooks/useFarm';
import { DEVICE_CODE } from '@/lib/backend/farm';
import CropMark from '@/components/CropMark';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  // 'pot' returns a pot id, 'device' returns a device code (SBX-0000).
  mode?: 'pot' | 'device';
  onScanComplete: (value: string) => void;
}

const READER_ID = 'smartbrix-qr-reader';

// A pot sticker holds "smartbrix:pot:<id>" (or just the id); a device sticker
// holds its code. Returns null for anything else.
export const parseScan = (text: string, mode: 'pot' | 'device', potIds: string[]) => {
  const raw = text.trim();
  if (mode === 'device') {
    const code = raw.replace(/^smartbrix:device:/i, '').toUpperCase();
    return DEVICE_CODE.test(code) ? code : null;
  }
  const id = raw.replace(/^smartbrix:pot:/i, '');
  return potIds.includes(id) ? id : null;
};

interface ScannerLike {
  start: (...args: unknown[]) => Promise<unknown>;
  stop: () => Promise<void>;
  isScanning?: boolean;
}

const QRScannerModal = ({ isOpen, onClose, mode = 'pot', onScanComplete }: QRScannerModalProps) => {
  const { farm } = useFarm();
  const [cameraError, setCameraError] = useState<string | null>(null);
  const scannerRef = useRef<ScannerLike | null>(null);
  const doneRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return;
    doneRef.current = false;
    setCameraError(null);
    let cancelled = false;

    (async () => {
      try {
        const { Html5Qrcode } = await import('html5-qrcode');
        if (cancelled) return;
        const scanner = new Html5Qrcode(READER_ID) as unknown as ScannerLike;
        scannerRef.current = scanner;
        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decoded: string) => {
            if (doneRef.current) return;
            const value = parseScan(decoded, mode, farm.pots.map((p) => p.id));
            if (!value) {
              toast.error(mode === 'pot' ? 'QR นี้ไม่ใช่กระถางในฟาร์มนี้' : 'QR นี้ไม่ใช่รหัสอุปกรณ์ SmartBrix');
              return;
            }
            doneRef.current = true;
            onScanComplete(value);
          },
          () => {},
        );
      } catch {
        if (!cancelled) setCameraError('เปิดกล้องไม่ได้ อนุญาตการใช้กล้อง หรือเลือกจากรายการด้านล่างแทน');
      }
    })();

    return () => {
      cancelled = true;
      const s = scannerRef.current;
      scannerRef.current = null;
      if (s?.isScanning !== false) s?.stop().catch(() => {});
    };
  }, [isOpen, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/90 animate-fade-in" onClick={onClose} />

      <div className="relative w-full max-w-md mx-4">
        <button onClick={onClose} aria-label="ปิด" className="absolute -top-12 right-0 p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors">
          <X className="w-6 h-6 text-white" />
        </button>

        <div className="bg-card rounded-3xl overflow-hidden">
          <div className="relative aspect-square bg-black flex items-center justify-center">
            <div id={READER_ID} className="absolute inset-0 [&_video]:object-cover [&_video]:w-full [&_video]:h-full" />
            {cameraError && (
              <div className="relative z-10 flex flex-col items-center gap-3 px-6 text-center">
                <Camera className="w-12 h-12 text-white/50" />
                <p className="text-sm text-white/80">{cameraError}</p>
              </div>
            )}
          </div>

          <div className="p-5 space-y-3 max-h-[40vh] overflow-y-auto">
            <div className="text-center">
              <h2 className="text-lg font-bold text-foreground">
                {mode === 'pot' ? 'สแกน QR Code กระถาง' : 'สแกน QR Code อุปกรณ์'}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {mode === 'pot' ? 'หรือแตะเลือกกระถางจากรายการ' : 'เล็งกล้องไปที่สติกเกอร์บนกล่องอุปกรณ์'}
              </p>
            </div>

            {mode === 'pot' && (
              <div className="space-y-2">
                {farm.pots.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => onScanComplete(p.id)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl bg-muted/50 hover:bg-muted text-left"
                  >
                    <CropMark crop={p.icon} size="sm" />
                    <span className="flex-1 min-w-0 truncate text-sm font-medium text-foreground">{p.name}</span>
                    <span className="text-xs text-muted-foreground truncate">{p.group}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRScannerModal;
