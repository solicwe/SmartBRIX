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

export const listOrders = (userId: string) =>
  read<Order[]>(ordersKey(userId), []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

// Everything the account has ever paid for, used to stop people buying the
// same recipe twice.
export const ownedRecipeIds = (userId: string) => {
  const owned = new Set<string>();
  listOrders(userId).forEach((order) => order.items.forEach((item) => owned.add(item.id)));
  return owned;
};

export const checkout = async (userId: string, card: CardInput): Promise<Order> => {
  const items = loadCart(userId);
  if (items.length === 0) throw new Error('ตะกร้าว่าง');

  const total = cartTotal(items);
  const receipt = await charge(total, card);

  const order: Order = {
    id: `ord_${randomToken(12)}`,
    userId,
    items,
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
