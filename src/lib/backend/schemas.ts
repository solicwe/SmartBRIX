import { z } from 'zod';

// Every value that comes from a form goes through one of these before it is
// stored, so nothing downstream has to re-check shapes or lengths.

// Rejecting the handful of passwords that show up in every breach list is worth
// more than piling on symbol requirements people work around with "Password1!".
const WORST_PASSWORDS = new Set([
  'password', 'password1', '12345678', '123456789', 'qwertyui', 'qwerty123',
  'iloveyou', 'admin123', 'welcome1', 'abc12345', 'letmein1', '11111111',
]);

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'กรุณากรอกอีเมล')
  .max(254, 'อีเมลยาวเกินไป')
  .email('รูปแบบอีเมลไม่ถูกต้อง')
  .transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(8, 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร')
  .max(128, 'รหัสผ่านยาวเกินไป')
  .refine((v) => /[A-Za-z]/.test(v), 'รหัสผ่านต้องมีตัวอักษรอย่างน้อย 1 ตัว')
  .refine((v) => /[0-9]/.test(v), 'รหัสผ่านต้องมีตัวเลขอย่างน้อย 1 ตัว')
  .refine((v) => !WORST_PASSWORDS.has(v.toLowerCase()), 'รหัสผ่านนี้เดาง่ายเกินไป');

export const nameSchema = z
  .string()
  .trim()
  .min(2, 'ชื่อสั้นเกินไป')
  .max(60, 'ชื่อยาวเกินไป');

// The farm handle is an identifier, not a label. It appears in the marketplace
// next to everything the grower sells, so it follows the same rules a username
// would: unique, lowercase, no spaces, and changeable only a couple of times.
const RESERVED_HANDLES = new Set([
  'admin', 'administrator', 'support', 'help', 'root', 'system', 'official',
  'smartbrix', 'brix', 'api', 'www', 'mail', 'shop', 'market', 'staff',
  'moderator', 'security', 'billing', 'null', 'undefined',
]);

export const handleSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'ต้องมีอย่างน้อย 3 ตัวอักษร')
  .max(20, 'ต้องไม่เกิน 20 ตัวอักษร')
  .regex(/^[a-z][a-z0-9_]*$/, 'ใช้ได้เฉพาะ a-z, 0-9 และ _ และต้องขึ้นต้นด้วยตัวอักษร')
  .refine((v) => !v.endsWith('_'), 'ห้ามลงท้ายด้วย _')
  .refine((v) => !v.includes('__'), 'ห้ามมี _ ติดกัน')
  .refine((v) => !RESERVED_HANDLES.has(v), 'ชื่อนี้ถูกสงวนไว้');

export const signUpSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
});

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'กรุณากรอกรหัสผ่าน'),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;

// Luhn is what the card networks actually use, so a typo in a digit gets caught
// here instead of after a pretend round trip.
export const passesLuhn = (digits: string) => {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let value = digits.charCodeAt(i) - 48;
    if (value < 0 || value > 9) return false;
    if (double) {
      value *= 2;
      if (value > 9) value -= 9;
    }
    sum += value;
    double = !double;
  }
  return sum % 10 === 0;
};

export const detectCardBrand = (digits: string) => {
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'Amex';
  if (/^(62|81)/.test(digits)) return 'UnionPay';
  if (/^35/.test(digits)) return 'JCB';
  return 'Card';
};

const expiryIsFuture = (value: string) => {
  const [monthRaw, yearRaw] = value.split('/');
  const month = Number(monthRaw);
  const year = 2000 + Number(yearRaw);
  if (!month || month < 1 || month > 12) return false;
  const now = new Date();
  // A card is good through the last day of its printed month.
  const endOfMonth = new Date(year, month, 1).getTime();
  return endOfMonth > now.getTime();
};

export const cardSchema = z.object({
  holder: nameSchema,
  number: z
    .string()
    .transform((v) => v.replace(/[\s-]/g, ''))
    .pipe(
      z
        .string()
        .regex(/^[0-9]{12,19}$/, 'หมายเลขบัตรต้องเป็นตัวเลข 12 ถึง 19 หลัก')
        .refine(passesLuhn, 'หมายเลขบัตรไม่ถูกต้อง'),
    ),
  expiry: z
    .string()
    .regex(/^(0[1-9]|1[0-2])\/[0-9]{2}$/, 'ใช้รูปแบบ MM/YY')
    .refine(expiryIsFuture, 'บัตรหมดอายุแล้ว'),
  cvc: z.string().regex(/^[0-9]{3,4}$/, 'CVC ต้องเป็นตัวเลข 3 หรือ 4 หลัก'),
});

export type CardInput = z.infer<typeof cardSchema>;

// Turns a zod failure into a plain { field: message } map for the forms.
export const fieldErrors = (error: z.ZodError) => {
  const out: Record<string, string> = {};
  error.issues.forEach((issue) => {
    const key = String(issue.path[0] ?? 'form');
    if (!out[key]) out[key] = issue.message;
  });
  return out;
};
