import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  addToCart,
  cartCount,
  cartTotal,
  checkout as backendCheckout,
  clearCart,
  loadCart,
  listOrders,
  removeFromCart,
  setQuantity,
  type CartItem,
  type Order,
} from '@/lib/backend/shop';
import type { CardInput } from '@/lib/backend/schemas';
import { useAuth } from '@/hooks/useAuth';
import { recordSales } from '@/lib/backend/market';

interface CartContextValue {
  items: CartItem[];
  orders: Order[];
  owned: Set<string>;
  count: number;
  total: number;
  add: (item: Omit<CartItem, 'quantity'>) => void;
  setQty: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  checkout: (card: CardInput, coupon?: string) => Promise<Order>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  const reload = useCallback(() => {
    if (!user) {
      setItems([]);
      setOrders([]);
      return;
    }
    setItems(loadCart(user.id));
    setOrders(listOrders(user.id));
  }, [user]);

  useEffect(() => reload(), [reload]);

  const add = useCallback((item: Omit<CartItem, 'quantity'>) => {
    if (!user) return;
    setItems(addToCart(user.id, item));
  }, [user]);

  const setQty = useCallback((id: string, quantity: number) => {
    if (!user) return;
    setItems(setQuantity(user.id, id, quantity));
  }, [user]);

  const remove = useCallback((id: string) => {
    if (!user) return;
    setItems(removeFromCart(user.id, id));
  }, [user]);

  const clear = useCallback(() => {
    if (!user) return;
    setItems(clearCart(user.id));
  }, [user]);

  const checkout = useCallback(async (card: CardInput, coupon?: string) => {
    if (!user) throw new Error('กรุณาเข้าสู่ระบบก่อน');
    const order = await backendCheckout(user.id, card, coupon);
    recordSales(order);
    reload();
    return order;
  }, [user, reload]);

  // Derived from the orders we already hold rather than re-reading storage, so
  // it stays in step with what the rest of the context is showing.
  const owned = useMemo(() => {
    const ids = new Set<string>();
    orders.forEach((order) => order.items.forEach((item) => ids.add(item.id)));
    return ids;
  }, [orders]);

  const value = useMemo(
    () => ({
      items,
      orders,
      owned,
      count: cartCount(items),
      total: cartTotal(items),
      add,
      setQty,
      remove,
      clear,
      checkout,
    }),
    [items, orders, owned, add, setQty, remove, clear, checkout],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
