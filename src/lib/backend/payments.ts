import { cardSchema, detectCardBrand, type CardInput } from './schemas';
import { randomToken } from './crypto';

// Stand in for a payment provider. No money moves, but the parts that matter
// for correctness are real: the number is validated, the charge can fail, and
// the full card number never leaves this function.

export interface Charge {
  reference: string;
  brand: string;
  last4: string;
  amount: number;
  createdAt: string;
}

export class PaymentError extends Error {
  field?: string;
  constructor(message: string, field?: string) {
    super(message);
    this.name = 'PaymentError';
    this.field = field;
  }
}

// Mirrors the well known provider test numbers so the failure paths in the UI
// can actually be exercised rather than assumed.
const DECLINE_CODES: Record<string, string> = {
  '4000000000000002': 'บัตรถูกปฏิเสธ กรุณาลองใช้บัตรใบอื่น',
  '4000000000009995': 'ยอดเงินในบัตรไม่พอ',
  '4000000000000069': 'บัตรหมดอายุแล้ว',
};

export const charge = async (amount: number, input: CardInput): Promise<Charge> => {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new PaymentError('ยอดชำระไม่ถูกต้อง');
  }

  const card = cardSchema.parse(input);

  // Stand in for network latency so loading states get exercised.
  await new Promise((resolve) => setTimeout(resolve, 900));

  const decline = DECLINE_CODES[card.number];
  if (decline) throw new PaymentError(decline, 'number');

  const receipt: Charge = {
    reference: `ch_${randomToken(18)}`,
    brand: detectCardBrand(card.number),
    last4: card.number.slice(-4),
    amount,
    createdAt: new Date().toISOString(),
  };

  // card.number and card.cvc go out of scope here and are never persisted.
  return receipt;
};
