import { beforeEach, describe, expect, it } from 'vitest';
import { clearAll } from './store';
import { addToCart, checkout, couponDiscount } from './shop';
import {
  deleteListing,
  followersOf,
  isFollowing,
  publicListings,
  recordSales,
  saveListing,
  saveReview,
  saveShop,
  searchListings,
  shopOf,
  shopStats,
  statsOf,
  toggleFollow,
  type ListingInput,
} from './market';

const CARD = { holder: 'Test Buyer', number: '4242424242424242', expiry: '12/34', cvc: '123' };
const SHOP = { name: 'สวนทดสอบ', logo: '🍈', description: 'ร้านทดสอบ', province: 'นครปฐม' };
const RECIPE: ListingInput = {
  name: 'เมลอนทดสอบ',
  description: 'หวาน',
  crop: 'melon',
  price: 79,
  targetBrix: 15,
  stressLevel: 60,
  moistureTarget: 40,
  published: true,
};

const buy = async (buyer: string, id: string, coupon?: string) => {
  const l = publicListings().find((x) => x.id === id)!;
  addToCart(buyer, { id: l.id, name: l.name, crop: l.crop, price: l.price });
  const order = await checkout(buyer, CARD, coupon);
  recordSales(order);
  return order;
};

beforeEach(() => clearAll());

describe('shop setup', () => {
  it('opens a shop and rejects a short or taken name', () => {
    expect(() => saveShop('u1', { ...SHOP, name: 'ab' })).toThrow();
    saveShop('u1', SHOP);
    expect(shopOf('u1')?.name).toBe('สวนทดสอบ');
    expect(() => saveShop('u2', SHOP)).toThrow('ชื่อร้านนี้มีคนใช้แล้ว');
    expect(() => saveShop('u2', { ...SHOP, name: 'FarmTech Pro' })).toThrow('ชื่อร้านนี้มีคนใช้แล้ว');
    // Editing your own shop keeps its name valid.
    expect(saveShop('u1', { ...SHOP, description: 'ใหม่' }).description).toBe('ใหม่');
  });

  it('needs a shop and a fair price to list a recipe', () => {
    expect(() => saveListing('u1', RECIPE)).toThrow('กรุณาตั้งร้าน');
    saveShop('u1', SHOP);
    expect(() => saveListing('u1', { ...RECIPE, price: 5 })).toThrow('ราคา');
    const l = saveListing('u1', RECIPE);
    expect(publicListings().some((x) => x.id === l.id)).toBe(true);
    saveListing('u1', { ...RECIPE, published: false }, l.id);
    expect(publicListings().some((x) => x.id === l.id)).toBe(false);
  });

  it('only lets the owner edit or delete a listing', () => {
    saveShop('u1', SHOP);
    saveShop('u2', { ...SHOP, name: 'ร้านอื่น' });
    const l = saveListing('u1', RECIPE);
    expect(() => saveListing('u2', RECIPE, l.id)).toThrow();
    deleteListing('u2', l.id);
    expect(publicListings().some((x) => x.id === l.id)).toBe(true);
    deleteListing('u1', l.id);
    expect(publicListings().some((x) => x.id === l.id)).toBe(false);
  });
});

describe('buying, sales and reviews', () => {
  it('counts a sale for the seller and lets only the buyer review', async () => {
    saveShop('seller', SHOP);
    const l = saveListing('seller', RECIPE);
    expect(() => saveReview('buyer', 'B', l.id, 5, 'ดี')).toThrow('ผู้ที่ซื้อ');
    await buy('buyer', l.id);
    expect(statsOf(l)).toMatchObject({ sold: 1, revenue: 79 });
    expect(shopStats(shopOf('seller')!.id).revenue).toBe(79);

    saveReview('buyer', 'B', l.id, 4, 'ดี');
    saveReview('buyer', 'B', l.id, 5, 'ดีมาก'); // replaces, not adds
    const s = statsOf(l);
    expect(s.reviews).toBe(1);
    expect(s.rating).toBe(5);
    expect(s.distribution).toEqual([1, 0, 0, 0, 0]);
    expect(() => saveReview('seller', 'S', l.id, 5, '')).toThrow('ร้านตัวเอง');
  });

  it('applies coupons at checkout and refuses one below its minimum', async () => {
    expect(couponDiscount('smart10', 149).discount).toBe(15);
    expect(() => couponDiscount('NEWFARM', 149)).toThrow('฿200');
    expect(() => couponDiscount('NOPE', 149)).toThrow();
    const order = await buy('buyer', 'sample-1', 'SMART10');
    expect(order).toMatchObject({ subtotal: 149, discount: 15, total: 134, coupon: 'SMART10' });
  });
});

describe('follows and search', () => {
  it('toggles a follow and counts followers', () => {
    expect(toggleFollow('a', 'sample-berry')).toBe(true);
    toggleFollow('b', 'sample-berry');
    expect(isFollowing('a', 'sample-berry')).toBe(true);
    expect(followersOf('sample-berry')).toBe(2);
    expect(toggleFollow('a', 'sample-berry')).toBe(false);
    expect(followersOf('sample-berry')).toBe(1);
  });

  it('finds by name, description or shop, and sorts', () => {
    const all = publicListings();
    expect(searchListings(all, { query: 'GrapeKing' }).map((r) => r.listing.id)).toEqual(['sample-6']);
    expect(searchListings(all, { crop: 'tomato' })).toHaveLength(1);
    const prices = searchListings(all, { sort: 'price-asc' }).map((r) => r.listing.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    expect(searchListings(all, { sort: 'popular' })[0].listing.id).toBe('sample-3');
    expect(searchListings(all, { only: new Set(['sample-2']) })).toHaveLength(1);
  });
});

describe('chat', () => {
  it('keeps a thread between a buyer and a seller', async () => {
    const { sendMessage, messagesOf, threadIdOf, threadsOfShop } = await import('./market');
    saveShop('seller', SHOP);
    const shopId = shopOf('seller')!.id;
    const t = threadIdOf(shopId, 'buyer');
    expect(() => sendMessage(t, 'buyer', 'B', '  ')).toThrow();
    sendMessage(t, 'buyer', 'B', 'ใช้กับเมลอนญี่ปุ่นได้ไหม');
    expect(threadsOfShop(shopId)[0]).toMatchObject({ buyerName: 'B', waiting: true });
    sendMessage(t, 'seller', 'S', 'ได้ครับ');
    expect(messagesOf(t).map((m) => m.from)).toEqual(['buyer', 'seller']);
    expect(threadsOfShop(shopId)[0].waiting).toBe(false);
  });

  it('answers once, automatically and labelled, for a sample shop', async () => {
    const { sendMessage, messagesOf, threadIdOf } = await import('./market');
    const t = threadIdOf('sample-farmtech', 'buyer');
    sendMessage(t, 'buyer', 'B', 'สวัสดี');
    sendMessage(t, 'buyer', 'B', 'อีกคำถาม');
    expect(messagesOf(t).filter((m) => m.auto)).toHaveLength(1);
  });
});
