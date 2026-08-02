import { describe, expect, it, beforeEach } from 'vitest';
import { hashPassword, verifyPassword, randomToken } from './crypto';
import { cardSchema, passesLuhn, detectCardBrand, passwordSchema, emailSchema, handleSchema } from './schemas';
import {
  signUp, signIn, currentUser, signOut, AuthError,
  claimHandle, changeHandle, handleIsAvailable, HANDLE_CHANGE_ALLOWANCE,
} from './auth';
import { addToCart, cartTotal, setQuantity, loadCart, checkout } from './shop';
import { clearAll } from './store';

const VALID_CARD = { holder: 'Sorawit P', number: '4242424242424242', expiry: '12/34', cvc: '123' };

beforeEach(() => clearAll());

describe('password hashing', () => {
  it('never keeps the plaintext and still verifies', async () => {
    const record = await hashPassword('melon2026');
    expect(JSON.stringify(record)).not.toContain('melon2026');
    expect(await verifyPassword('melon2026', record)).toBe(true);
    expect(await verifyPassword('melon2027', record)).toBe(false);
  });

  it('salts each record so identical passwords differ', async () => {
    const a = await hashPassword('samepass1');
    const b = await hashPassword('samepass1');
    expect(a.salt).not.toBe(b.salt);
    expect(a.hash).not.toBe(b.hash);
  });

  it('produces tokens of the requested length', () => {
    expect(randomToken(32)).toHaveLength(32);
    expect(randomToken(16)).not.toBe(randomToken(16));
  });
});

describe('input validation', () => {
  it('lowercases and trims emails', () => {
    expect(emailSchema.parse('  Farmer@Example.COM ')).toBe('farmer@example.com');
  });

  it('rejects weak passwords', () => {
    expect(passwordSchema.safeParse('short1').success).toBe(false);
    expect(passwordSchema.safeParse('nodigitshere').success).toBe(false);
    expect(passwordSchema.safeParse('password').success).toBe(false);
    expect(passwordSchema.safeParse('melon2026').success).toBe(true);
  });
});

describe('card handling', () => {
  it('checks the Luhn digit', () => {
    expect(passesLuhn('4242424242424242')).toBe(true);
    expect(passesLuhn('4242424242424243')).toBe(false);
  });

  it('recognises the common brands', () => {
    expect(detectCardBrand('4242424242424242')).toBe('Visa');
    expect(detectCardBrand('5555555555554444')).toBe('Mastercard');
    expect(detectCardBrand('378282246310005')).toBe('Amex');
  });

  it('rejects an expired card', () => {
    expect(cardSchema.safeParse({ ...VALID_CARD, expiry: '01/20' }).success).toBe(false);
  });

  it('strips spacing from the number', () => {
    const parsed = cardSchema.parse({ ...VALID_CARD, number: '4242 4242 4242 4242' });
    expect(parsed.number).toBe('4242424242424242');
  });
});

describe('accounts', () => {
  const account = {
    name: 'Sorawit',
    email: 'farmer@example.com',
    password: 'melon2026',
  };

  it('signs up, persists a session, and signs out', async () => {
    const user = await signUp(account);
    expect(user.plan).toBe('free');
    // The handle is chosen on its own screen, so a new account starts without one.
    expect(user.handle).toBeNull();
    expect(currentUser()?.email).toBe('farmer@example.com');

    signOut();
    expect(currentUser()).toBeNull();
  });

  it('refuses a duplicate email', async () => {
    await signUp(account);
    await expect(signUp(account)).rejects.toBeInstanceOf(AuthError);
  });

  it('gives the same message for an unknown email and a bad password', async () => {
    await signUp(account);
    signOut();

    const wrongPassword = await signIn({ email: account.email, password: 'nope12345' }).catch((e) => e.message);
    const unknownEmail = await signIn({ email: 'ghost@example.com', password: 'nope12345' }).catch((e) => e.message);
    expect(wrongPassword).toBe(unknownEmail);
  });

  it('locks the account after repeated failures', async () => {
    await signUp(account);
    signOut();

    for (let i = 0; i < 5; i += 1) {
      await signIn({ email: account.email, password: 'wrongpass1' }).catch(() => undefined);
    }

    // Even the correct password is refused while the lockout is active.
    await expect(signIn({ email: account.email, password: account.password })).rejects.toThrow(/ลองผิดหลายครั้ง/);
  });
});

describe('cart and checkout', () => {
  const userId = 'user-1';
  const recipe = { id: 'r1', name: 'สูตรเมลอน', crop: 'melon', price: 149 };

  it('adds once and totals', () => {
    addToCart(userId, recipe);
    const items = loadCart(userId);
    expect(items).toHaveLength(1);
    expect(cartTotal(items)).toBe(149);
  });

  it('will not add the same licence twice', () => {
    addToCart(userId, recipe);
    addToCart(userId, recipe);
    expect(loadCart(userId)).toHaveLength(1);
  });

  it('drops the line when the quantity hits zero', () => {
    addToCart(userId, recipe);
    expect(setQuantity(userId, recipe.id, 0)).toHaveLength(0);
  });

  it('never lets a licence go above one', () => {
    addToCart(userId, recipe);
    expect(setQuantity(userId, recipe.id, 999)[0].quantity).toBe(1);
  });

  it('records an order without ever storing the card number', async () => {
    addToCart(userId, recipe);
    const order = await checkout(userId, VALID_CARD);

    expect(order.total).toBe(149);
    expect(order.payment.last4).toBe('4242');
    expect(JSON.stringify(order)).not.toContain('4242424242424242');
    expect(JSON.stringify(order)).not.toContain(VALID_CARD.cvc);
    // the cart is emptied once the charge goes through
    expect(loadCart(userId)).toHaveLength(0);
  });

  it('refuses to charge an empty cart', async () => {
    await expect(checkout(userId, VALID_CARD)).rejects.toThrow();
  });

  it('surfaces a declined card', async () => {
    addToCart(userId, recipe);
    await expect(
      checkout(userId, { ...VALID_CARD, number: '4000000000000002' }),
    ).rejects.toThrow(/ปฏิเสธ/);
  });
});

describe('farm handle', () => {
  const account = { name: 'Sorawit', email: 'farmer@example.com', password: 'melon2026' };
  const other = { name: 'Ploy', email: 'ploy@example.com', password: 'berry2026' };

  it('accepts a valid handle and rejects a malformed one', () => {
    expect(handleSchema.safeParse('melon_farm').success).toBe(true);
    expect(handleSchema.safeParse('ml').success).toBe(false);        // too short
    expect(handleSchema.safeParse('9farm').success).toBe(false);     // starts with a digit
    expect(handleSchema.safeParse('my farm').success).toBe(false);   // space
    expect(handleSchema.safeParse('farm__x').success).toBe(false);   // double underscore
    expect(handleSchema.safeParse('farm_').success).toBe(false);     // trailing underscore
    expect(handleSchema.safeParse('admin').success).toBe(false);     // reserved
  });

  it('normalises to lowercase', () => {
    expect(handleSchema.parse('  MelonFarm  ')).toBe('melonfarm');
  });

  it('will not hand the same handle to two accounts', async () => {
    const a = await signUp(account);
    claimHandle(a.id, 'melon_farm');
    signOut();

    const b = await signUp(other);
    expect(() => claimHandle(b.id, 'melon_farm')).toThrow(/มีคนใช้แล้ว/);
    expect(handleIsAvailable('melon_farm', b.id)).toBe(false);
    expect(handleIsAvailable('berry_farm', b.id)).toBe(true);
  });

  it('spends one allowed change per rename and then stops', async () => {
    const user = await signUp(account);
    claimHandle(user.id, 'first_farm');

    // Claiming does not cost a change, only renaming does.
    expect(currentUser()?.handleChangesLeft).toBe(HANDLE_CHANGE_ALLOWANCE);

    for (let i = 0; i < HANDLE_CHANGE_ALLOWANCE; i += 1) {
      changeHandle(user.id, `farm_v${i}`);
    }

    expect(currentUser()?.handleChangesLeft).toBe(0);
    expect(() => changeHandle(user.id, 'one_more_farm')).toThrow(/ครบจำนวนครั้ง/);
    expect(currentUser()?.handle).toBe(`farm_v${HANDLE_CHANGE_ALLOWANCE - 1}`);
  });

  it('does not spend a change when the handle is unchanged', async () => {
    const user = await signUp(account);
    claimHandle(user.id, 'melon_farm');
    expect(() => changeHandle(user.id, 'melon_farm')).toThrow(/ชื่อเดิม/);
    expect(currentUser()?.handleChangesLeft).toBe(HANDLE_CHANGE_ALLOWANCE);
  });
});
