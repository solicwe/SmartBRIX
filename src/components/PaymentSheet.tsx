import { useState } from 'react';
import { CreditCard, Loader2, Lock, X } from 'lucide-react';
import { z } from 'zod';
import { cardSchema, detectCardBrand, fieldErrors, type CardInput } from '@/lib/backend/schemas';
import { PaymentError } from '@/lib/backend/payments';

interface PaymentSheetProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  title: string;
  description?: string;
  onPay: (card: CardInput) => Promise<void>;
}

const groupCardNumber = (value: string) =>
  value.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim();

const formatExpiry = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length < 3) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
};

const PaymentSheet = ({ isOpen, onClose, amount, title, description, onPay }: PaymentSheetProps) => {
  const [form, setForm] = useState({ holder: '', number: '', expiry: '', cvc: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  if (!isOpen) return null;

  const brand = detectCardBrand(form.number.replace(/\D/g, ''));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;

    setBusy(true);
    setErrors({});

    try {
      const card = cardSchema.parse(form);
      await onPay(card);
      setForm({ holder: '', number: '', expiry: '', cvc: '' });
      onClose();
    } catch (err) {
      if (err instanceof z.ZodError) {
        setErrors(fieldErrors(err));
      } else if (err instanceof PaymentError) {
        setErrors({ [err.field ?? 'form']: err.message });
      } else {
        setErrors({ form: err instanceof Error ? err.message : 'ชำระเงินไม่สำเร็จ' });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-card px-5 pt-3 pb-2 z-10">
          <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-3" />
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-foreground">{title}</h2>
              {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </div>
            <button onClick={onClose} className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors">
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-5 pb-8 space-y-3" noValidate>
          <div className="flex items-center justify-between p-4 rounded-xl bg-primary/5 border border-primary/20">
            <span className="text-sm text-muted-foreground">ยอดชำระ</span>
            <span className="text-2xl font-bold text-primary">฿{amount.toLocaleString('th-TH')}</span>
          </div>

          <Field
            label="ชื่อบนบัตร"
            value={form.holder}
            onChange={(v) => setForm((p) => ({ ...p, holder: v }))}
            error={errors.holder}
            placeholder="SORAWIT P"
            autoComplete="cc-name"
          />

          <Field
            label="หมายเลขบัตร"
            value={form.number}
            onChange={(v) => setForm((p) => ({ ...p, number: groupCardNumber(v) }))}
            error={errors.number}
            placeholder="4242 4242 4242 4242"
            inputMode="numeric"
            autoComplete="cc-number"
            trailing={<span className="text-xs font-medium text-muted-foreground">{brand}</span>}
          />

          <div className="grid grid-cols-2 gap-3">
            <Field
              label="วันหมดอายุ"
              value={form.expiry}
              onChange={(v) => setForm((p) => ({ ...p, expiry: formatExpiry(v) }))}
              error={errors.expiry}
              placeholder="MM/YY"
              inputMode="numeric"
              autoComplete="cc-exp"
            />
            <Field
              label="CVC"
              value={form.cvc}
              onChange={(v) => setForm((p) => ({ ...p, cvc: v.replace(/\D/g, '').slice(0, 4) }))}
              error={errors.cvc}
              placeholder="123"
              inputMode="numeric"
              autoComplete="cc-csc"
              type="password"
            />
          </div>

          {errors.form && (
            <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20">
              <p className="text-sm text-destructive">{errors.form}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full btn-gradient py-4 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <CreditCard className="w-5 h-5" />}
            {busy ? 'กำลังดำเนินการ...' : `ชำระ ฿${amount.toLocaleString('th-TH')}`}
          </button>

          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <Lock className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
            <p>
              โหมดทดลอง ไม่มีการตัดเงินจริง และไม่มีการเก็บหมายเลขบัตร
              <br />
              ใช้ 4242 4242 4242 4242 เพื่อทดสอบสำเร็จ หรือ 4000 0000 0000 0002 เพื่อทดสอบบัตรถูกปฏิเสธ
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  inputMode?: 'numeric' | 'text';
  autoComplete?: string;
  type?: string;
  trailing?: React.ReactNode;
}

const Field = ({ label, value, onChange, error, trailing, ...rest }: FieldProps) => (
  <div>
    <label className="block text-xs font-medium text-muted-foreground mb-1.5">{label}</label>
    <div
      className={`flex items-center gap-2 px-3 rounded-xl bg-background border transition-colors ${
        error ? 'border-destructive' : 'border-border focus-within:border-primary'
      }`}
    >
      <input
        {...rest}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        className="flex-1 py-3 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
      />
      {trailing}
    </div>
    {error && <p className="text-xs text-destructive mt-1">{error}</p>}
  </div>
);

export default PaymentSheet;
