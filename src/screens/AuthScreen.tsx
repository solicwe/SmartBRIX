import { useState } from 'react';
import { Eye, EyeOff, Play, Loader2, Lock, Mail, Sprout, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import { z } from 'zod';
import { useAuth } from '@/hooks/useAuth';
import { AuthError } from '@/lib/backend/auth';
import { fieldErrors, signInSchema, signUpSchema } from '@/lib/backend/schemas';

type Mode = 'signin' | 'signup';

const AuthScreen = () => {
  const { signIn, signUp, startDemo } = useAuth();
  const [mode, setMode] = useState<Mode>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: '', form: '' }));
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;

    setBusy(true);
    setErrors({});

    try {
      if (mode === 'signup') {
        const parsed = signUpSchema.parse(form);
        await signUp(parsed);
        toast.success('สร้างบัญชีสำเร็จ', { description: `ยินดีต้อนรับ ${parsed.name}` });
      } else {
        const parsed = signInSchema.parse({ email: form.email, password: form.password });
        await signIn(parsed);
        toast.success('เข้าสู่ระบบแล้ว');
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        setErrors(fieldErrors(err));
      } else if (err instanceof AuthError) {
        setErrors({ [err.field ?? 'form']: err.message });
      } else {
        setErrors({ form: 'เกิดข้อผิดพลาด กรุณาลองใหม่' });
      }
    } finally {
      setBusy(false);
    }
  };

  const field = (name: string) => errors[name];

  return (
    <div className="min-h-screen flex flex-col justify-center px-5 py-10 bg-background">
      <div className="w-full max-w-sm mx-auto">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-4">
            <Sprout className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">SmartBrix</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {mode === 'signin' ? 'เข้าสู่ระบบเพื่อดูสวนของคุณ' : 'สร้างบัญชีเพื่อเริ่มใช้งาน'}
          </p>
        </div>

        {/* Mode switch */}
        <div className="flex gap-1 p-1 bg-muted rounded-xl mb-5">
          {(['signin', 'signup'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => switchMode(m)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                mode === m ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'
              }`}
            >
              {m === 'signin' ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          {mode === 'signup' && (
            <>
              <Field
                icon={<UserIcon className="w-4 h-4" />}
                placeholder="ชื่อของคุณ"
                value={form.name}
                onChange={update('name')}
                error={field('name')}
                autoComplete="name"
              />
            </>
          )}

          <Field
            icon={<Mail className="w-4 h-4" />}
            type="email"
            placeholder="อีเมล"
            value={form.email}
            onChange={update('email')}
            error={field('email')}
            autoComplete="email"
          />

          <Field
            icon={<Lock className="w-4 h-4" />}
            type={showPassword ? 'text' : 'password'}
            placeholder="รหัสผ่าน"
            value={form.password}
            onChange={update('password')}
            error={field('password')}
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            trailing={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="p-1 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            }
          />

          {mode === 'signup' && !field('password') && (
            <p className="text-xs text-muted-foreground px-1">
              อย่างน้อย 8 ตัวอักษร ต้องมีทั้งตัวอักษรและตัวเลข
            </p>
          )}

          {field('form') && (
            <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20">
              <p className="text-sm text-destructive">{field('form')}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full btn-gradient py-3.5 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === 'signin' ? 'เข้าสู่ระบบ' : 'สร้างบัญชี'}
          </button>
        </form>

        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await startDemo();
              toast.success('เข้าสู่ฟาร์มสาธิตแล้ว');
            } catch {
              setErrors({ form: 'เปิดฟาร์มสาธิตไม่สำเร็จ กรุณาลองใหม่' });
            } finally {
              setBusy(false);
            }
          }}
          className="w-full mt-3 py-3.5 rounded-xl border-2 border-primary text-primary font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <Play className="w-4 h-4 fill-current" />
          ทดลองใช้ทันที (ฟาร์มสาธิต)
        </button>

        <p className="text-xs text-muted-foreground text-center mt-6 leading-relaxed">
          บัญชีนี้เก็บอยู่ในเบราว์เซอร์เครื่องนี้เท่านั้น
          <br />
          เหมาะสำหรับทดลองใช้งาน ยังไม่ได้เชื่อมกับเซิร์ฟเวอร์จริง
        </p>
      </div>
    </div>
  );
};

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon: React.ReactNode;
  error?: string;
  trailing?: React.ReactNode;
}

const Field = ({ icon, error, trailing, ...props }: FieldProps) => (
  <div>
    <div
      className={`flex items-center gap-2 px-3 rounded-xl bg-card border transition-colors ${
        error ? 'border-destructive' : 'border-border focus-within:border-primary'
      }`}
    >
      <span className="text-muted-foreground">{icon}</span>
      <input
        {...props}
        aria-invalid={!!error}
        className="flex-1 py-3 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
      />
      {trailing}
    </div>
    {error && <p className="text-xs text-destructive mt-1 px-1">{error}</p>}
  </div>
);

export default AuthScreen;
