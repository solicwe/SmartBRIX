import { useMemo, useState } from 'react';
import { AlertCircle, Check, X } from 'lucide-react';
import { z } from 'zod';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { AuthError, handleIsAvailable } from '@/lib/backend/auth';
import { handleSchema } from '@/lib/backend/schemas';

interface HandleChangeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const HandleChangeModal = ({ isOpen, onClose }: HandleChangeModalProps) => {
  const { user, changeHandle } = useAuth();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const left = user?.handleChangesLeft ?? 0;

  const status = useMemo(() => {
    if (!value) return null;
    const parsed = handleSchema.safeParse(value);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
    if (parsed.data === user?.handle) return { ok: false, message: 'เป็นชื่อเดิมอยู่แล้ว' };
    if (!handleIsAvailable(parsed.data, user?.id)) return { ok: false, message: 'ชื่อนี้มีคนใช้แล้ว' };
    return { ok: true, message: 'ใช้ชื่อนี้ได้' };
  }, [value, user?.id, user?.handle]);

  if (!isOpen) return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      changeHandle(value);
      toast.success('เปลี่ยนชื่อฟาร์มแล้ว', {
        description: `เหลือสิทธิ์เปลี่ยนอีก ${left - 1} ครั้ง`,
      });
      setValue('');
      onClose();
    } catch (err) {
      if (err instanceof z.ZodError) setError(err.issues[0].message);
      else if (err instanceof AuthError) setError(err.message);
      else setError('เกิดข้อผิดพลาด');
    }
  };

  const borderClass = error || status?.ok === false
    ? 'border-destructive'
    : status?.ok
      ? 'border-primary'
      : 'border-border focus-within:border-primary';

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center">
      <div className="absolute inset-0 bg-foreground/40 animate-fade-in" onClick={onClose} />

      <div className="sheet-surface max-w-lg rounded-t-xl animate-slide-up">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h2 className="font-semibold text-foreground">เปลี่ยนชื่อฟาร์ม</h2>
          <button
            onClick={onClose}
            aria-label="ปิด"
            className="p-1.5 rounded-md hover:bg-muted transition-colors"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        <form onSubmit={submit} className="px-4 py-4 space-y-4">
          <div className="flex items-center justify-between px-3 py-2.5 rounded-md bg-muted border border-border">
            <span className="text-sm text-muted-foreground">ชื่อปัจจุบัน</span>
            <span className="text-sm text-foreground readout">@{user?.handle}</span>
          </div>

          {left <= 0 ? (
            <div className="px-3 py-3 rounded-md bg-destructive/10 border border-destructive/25">
              <p className="text-sm text-destructive font-medium mb-1">ใช้สิทธิ์ครบแล้ว</p>
              <p className="text-xs text-destructive/80 leading-relaxed">
                คุณเปลี่ยนชื่อฟาร์มครบจำนวนครั้งที่กำหนดแล้ว หากจำเป็นต้องเปลี่ยนกรุณาติดต่อฝ่ายสนับสนุน
              </p>
            </div>
          ) : (
            <>
              <div>
                <label className="field-label mb-1.5" htmlFor="new-handle">
                  ชื่อใหม่
                </label>

                <div className={`flex items-center rounded-md bg-card border transition-colors ${borderClass}`}>
                  <span className="pl-3 text-sm text-muted-foreground readout">@</span>
                  <input
                    id="new-handle"
                    value={value}
                    onChange={(e) => {
                      setValue(e.target.value.toLowerCase().replace(/\s/g, ''));
                      setError('');
                    }}
                    placeholder="melon_farm"
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    maxLength={20}
                    className="flex-1 py-2.5 px-1.5 bg-transparent text-sm text-foreground readout placeholder:text-muted-foreground/60 focus:outline-none"
                  />
                  {status && (
                    <span className="pr-3">
                      {status.ok ? (
                        <Check className="w-4 h-4 text-primary" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-destructive" />
                      )}
                    </span>
                  )}
                </div>

                {error ? (
                  <p className="text-xs text-destructive mt-1.5">{error}</p>
                ) : status ? (
                  <p className={`text-xs mt-1.5 ${status.ok ? 'text-primary' : 'text-destructive'}`}>
                    {status.message}
                  </p>
                ) : null}
              </div>

              <div className="px-3 py-2.5 rounded-md bg-harvest/10 border border-harvest/25">
                <p className="text-xs text-foreground leading-relaxed">
                  เหลือสิทธิ์เปลี่ยนอีก <span className="readout font-semibold">{left}</span> ครั้ง
                  การเปลี่ยนชื่อจะทำให้ลิงก์ร้านเดิมใช้ไม่ได้
                </p>
              </div>

              <button type="submit" disabled={!status?.ok} className="w-full btn-primary py-3">
                ยืนยันการเปลี่ยนชื่อ
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
};

export default HandleChangeModal;
