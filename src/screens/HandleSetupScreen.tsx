import { useMemo, useState } from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
import { z } from 'zod';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { AuthError, handleIsAvailable, HANDLE_CHANGE_ALLOWANCE } from '@/lib/backend/auth';
import { handleSchema } from '@/lib/backend/schemas';
import Wordmark from '@/components/Wordmark';

// Shown once, straight after sign up. Kept off the registration form so that
// form stays short, and given its own screen because the choice is permanent
// enough to deserve the space.
const HandleSetupScreen = () => {
  const { user, claimHandle, signOut } = useAuth();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const status = useMemo(() => {
    if (!value) return null;
    const parsed = handleSchema.safeParse(value);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
    if (!handleIsAvailable(parsed.data, user?.id)) return { ok: false, message: 'ชื่อนี้มีคนใช้แล้ว' };
    return { ok: true, message: 'ใช้ชื่อนี้ได้' };
  }, [value, user?.id]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;

    setBusy(true);
    setError('');

    try {
      claimHandle(value);
      toast.success('ตั้งชื่อฟาร์มเรียบร้อย');
    } catch (err) {
      if (err instanceof z.ZodError) setError(err.issues[0].message);
      else if (err instanceof AuthError) setError(err.message);
      else setError('เกิดข้อผิดพลาด กรุณาลองใหม่');
    } finally {
      setBusy(false);
    }
  };

  const borderClass = error || status?.ok === false
    ? 'border-destructive'
    : status?.ok
      ? 'border-primary'
      : 'border-border focus-within:border-primary';

  return (
    <div className="min-h-screen flex flex-col justify-center px-6 py-12 bg-background">
      <div className="w-full max-w-[360px] mx-auto">
        <Wordmark className="mb-10" />

        <div className="mb-6">
          <h1 className="text-xl font-semibold text-foreground">ตั้งชื่อฟาร์ม</h1>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
            ชื่อนี้เป็นตัวระบุฟาร์มของคุณในตลาด ผู้ซื้อจะเห็นชื่อนี้ติดกับทุกสูตรที่คุณขาย
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4" noValidate>
          <div>
            <label className="field-label mb-1.5" htmlFor="handle">
              ชื่อฟาร์ม
            </label>

            <div className={`flex items-center rounded-md bg-card border transition-colors ${borderClass}`}>
              <span className="pl-3 text-sm text-muted-foreground readout">@</span>
              <input
                id="handle"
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
            ) : (
              <p className="text-xs text-muted-foreground mt-1.5">
                3 ถึง 20 ตัว ใช้ได้เฉพาะ a-z, 0-9 และ _
              </p>
            )}
          </div>

          <div className="px-3 py-2.5 rounded-md bg-muted border border-border">
            <p className="text-xs text-muted-foreground leading-relaxed">
              หลังตั้งแล้วเปลี่ยนได้อีก {HANDLE_CHANGE_ALLOWANCE} ครั้งเท่านั้น
              เหมือนการเปลี่ยนอีเมล จึงควรเลือกให้ดีตั้งแต่แรก
            </p>
          </div>

          <button type="submit" disabled={busy || !status?.ok} className="w-full btn-primary py-3">
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            ยืนยันและเริ่มใช้งาน
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-border text-center">
          <button
            type="button"
            onClick={signOut}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ออกจากระบบ
          </button>
        </div>
      </div>
    </div>
  );
};

export default HandleSetupScreen;
