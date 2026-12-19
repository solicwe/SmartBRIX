import { read, write } from './store';
import { randomToken } from './crypto';
import { charge, type Charge } from './payments';
import type { CardInput } from './schemas';

// Cart and order history, both scoped per account so two people sharing a
// laptop do not end up looking at each other's purchases.

export interface CartItem {
  id: string;
  name: string;
  /** Crop id, used to render the swatch that stands in for a product image. */
  crop: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  /** Before the coupon; older orders do not have it. */
  subtotal?: number;
  discount?: number;
  coupon?: string;
  total: number;
  payment: Pick<Charge, 'reference' | 'brand' | 'last4'>;
  createdAt: string;
}

// A recipe is a licence, not a sack of fertiliser. You either own it or you do
// not, so a line never goes above one and buying it twice is meaningless.
const MAX_QUANTITY = 1;

const cartKey = (userId: string) => `cart.${userId}`;
const ordersKey = (userId: string) => `orders.${userId}`;

export const loadCart = (userId: string) => read<CartItem[]>(cartKey(userId), []);

const saveCart = (userId: string, items: CartItem[]) => {
  write(cartKey(userId), items);
  return items;
};

export const cartTotal = (items: CartItem[]) =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export const cartCount = (items: CartItem[]) =>
  items.reduce((sum, item) => sum + item.quantity, 0);

export const addToCart = (userId: string, item: Omit<CartItem, 'quantity'>) => {
  const items = loadCart(userId);

  // Tapping add twice is a no-op rather than a second copy.
  if (items.some((i) => i.id === item.id)) return items;

  return saveCart(userId, [...items, { ...item, quantity: 1 }]);
};

export const setQuantity = (userId: string, id: string, quantity: number) => {
  const clamped = Math.max(0, Math.min(MAX_QUANTITY, Math.floor(quantity)));
  const items = loadCart(userId)
    .map((item) => (item.id === id ? { ...item, quantity: clamped } : item))
    .filter((item) => item.quantity > 0);
  return saveCart(userId, items);
};

export const removeFromCart = (userId: string, id: string) =>
  saveCart(userId, loadCart(userId).filter((item) => item.id !== id));

export const clearCart = (userId: string) => saveCart(userId, []);

// Promo codes, checked again at checkout so a stale cart cannot keep one it no longer meets.

export interface Coupon {
  code: string;
  label: string;
  percent?: number;
  amount?: number;
  minSubtotal?: number;
}

export const COUPONS: Coupon[] = [
  { code: 'SMART10', label: 'ลด 10%', percent: 10 },
  { code: 'NEWFARM', label: 'ลด ฿50 เมื่อซื้อครบ ฿200', amount: 50, minSubtotal: 200 },
];

export const couponDiscount = (code: string, subtotal: number) => {
  const coupon = COUPONS.find((c) => c.code === code.trim().toUpperCase());
  if (!coupon) throw new Error('ไม่พบโค้ดส่วนลดนี้');
  if (coupon.minSubtotal && subtotal < coupon.minSubtotal) throw new Error(`ใช้ได้เมื่อซื้อครบ ฿${coupon.minSubtotal}`);
  const raw = coupon.percent ? Math.round((subtotal * coupon.percent) / 100) : coupon.amount ?? 0;
  return { coupon, discount: Math.min(raw, subtotal) };
};

export const listOrders = (userId: string) =>
  read<Order[]>(ordersKey(userId), []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

// Everything the account has ever paid for, used to stop people buying the
// same recipe twice.
export const ownedRecipeIds = (userId: string) => {
  const owned = new Set<string>();
  listOrders(userId).forEach((order) => order.items.forEach((item) => owned.add(item.id)));
  return owned;
};

export const checkout = async (userId: string, card: CardInput, couponCode?: string): Promise<Order> => {
  const items = loadCart(userId);
  if (items.length === 0) throw new Error('ตะกร้าว่าง');

  const subtotal = cartTotal(items);
  const discount = couponCode ? couponDiscount(couponCode, subtotal).discount : 0;
  const total = subtotal - discount;
  const receipt = await charge(total, card);

  const order: Order = {
    id: `ord_${randomToken(12)}`,
    userId,
    items,
    subtotal,
    discount,
    coupon: couponCode ? couponCode.trim().toUpperCase() : undefined,
    total,
    payment: {
      reference: receipt.reference,
      brand: receipt.brand,
      last4: receipt.last4,
    },
    createdAt: new Date().toISOString(),
  };

  write(ordersKey(userId), [...read<Order[]>(ordersKey(userId), []), order]);
  clearCart(userId);
  return order;
};
