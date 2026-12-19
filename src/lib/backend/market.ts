import { read, write } from './store';
import { randomToken } from './crypto';
import { listOrders, type Order } from './shop';

// The recipe marketplace: shops, listings, reviews, follows, views and sales.
// Everything is shared by every account in this browser (one marketplace),
// except the sample shops, which live in code and are marked as samples.

export interface Shop {
  id: string;
  ownerId: string;
  name: string;
  logo: string;
  description: string;
  province: string;
  createdAt: string;
  sample?: boolean;
}

export interface Listing {
  id: string;
  shopId: string;
  name: string;
  description: string;
  crop: string;
  price: number;
  originalPrice?: number;
  targetBrix: number;
  stressLevel: number;
  moistureTarget: number;
  published: boolean;
  createdAt: string;
  // Sales made before this app existed; only sample listings have them.
  baseSold?: number;
}

export interface Review {
  id: string;
  listingId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Sale {
  listingId: string;
  shopId: string;
  buyerId: string;
  price: number;
  orderId: string;
  createdAt: string;
}

export const PRICE_MIN = 9;
export const PRICE_MAX = 999;

const K = {
  shops: 'market.shops',
  listings: 'market.listings',
  reviews: 'market.reviews',
  sales: 'market.sales',
  views: 'market.views',
  follows: 'market.follows',
};

const day = (n: number) => new Date(Date.UTC(2026, 0, 1 + n)).toISOString();

export const SAMPLE_SHOPS: Shop[] = [
  { id: 'sample-farmtech', ownerId: 'sample', name: 'FarmTech Pro', logo: '🍈', description: 'ฟาร์มเมลอนระบบปิด ทดลองสูตรจริงทุกฤดู', province: 'นครปฐม', createdAt: day(0), sample: true },
  { id: 'sample-uncle', ownerId: 'sample', name: 'สวนคุณลุง', logo: '🥒', description: 'สวนผักครอบครัว เน้นสูตรเก็บเกี่ยวไว', province: 'ราชบุรี', createdAt: day(3), sample: true },
  { id: 'sample-orchard', ownerId: 'sample', name: 'OrchardLab', logo: '🍅', description: 'แล็บมะเขือเทศเชอร์รี่ วัด Brix ทุกวัน', province: 'เชียงใหม่', createdAt: day(5), sample: true },
  { id: 'sample-berry', ownerId: 'sample', name: 'Berry Master', logo: '🍓', description: 'สตรอเบอร์รี่ดอยสูง', province: 'เชียงราย', createdAt: day(8), sample: true },
  { id: 'sample-water', ownerId: 'sample', name: 'สวนน้ำดี', logo: '🍉', description: 'แตงโมผลใหญ่ส่งตลาดไท', province: 'ขอนแก่น', createdAt: day(9), sample: true },
  { id: 'sample-grape', ownerId: 'sample', name: 'GrapeKing', logo: '🍇', description: 'องุ่นคุณภาพไวน์', province: 'นครราชสีมา', createdAt: day(12), sample: true },
];

export const SAMPLE_LISTINGS: Listing[] = [
  { id: 'sample-1', shopId: 'sample-farmtech', name: 'สูตรเมลอนหวานจัด Pro', description: 'เพิ่มความหวานด้วยการควบคุมรอบน้ำและ Stress สำหรับเมลอนพรีเมียม', crop: 'melon', price: 149, originalPrice: 299, targetBrix: 16, stressLevel: 70, moistureTarget: 35, published: true, createdAt: day(20), baseSold: 3420 },
  { id: 'sample-2', shopId: 'sample-uncle', name: 'สูตรเร่งโต เก็บเกี่ยวไว', description: 'รอบการเจริญเติบโตที่ปรับมาสำหรับการเก็บเกี่ยวรวดเร็ว', crop: 'cucumber', price: 99, targetBrix: 6, stressLevel: 20, moistureTarget: 60, published: true, createdAt: day(25), baseSold: 2156 },
  { id: 'sample-3', shopId: 'sample-orchard', name: 'มะเขือเทศเชอร์รี่ หวานกรอบ', description: 'สมดุลสำหรับมะเขือเทศเชอร์รี่ที่สมบูรณ์แบบพร้อมความหวาน', crop: 'tomato', price: 129, targetBrix: 9, stressLevel: 45, moistureTarget: 50, published: true, createdAt: day(30), baseSold: 5890 },
  { id: 'sample-4', shopId: 'sample-berry', name: 'สตรอเบอร์รี่ รสเข้มข้น', description: 'เพิ่มรสชาติสตรอเบอร์รี่ด้วยแสงและรอบน้ำที่เหมาะสม', crop: 'strawberry', price: 199, targetBrix: 11, stressLevel: 50, moistureTarget: 45, published: true, createdAt: day(60), baseSold: 1890 },
  { id: 'sample-5', shopId: 'sample-water', name: 'แตงโม ผลใหญ่ หวานฉ่ำ', description: 'พัฒนาผลขนาดใหญ่พร้อมรักษาระดับความหวาน', crop: 'watermelon', price: 159, originalPrice: 199, targetBrix: 12, stressLevel: 40, moistureTarget: 55, published: true, createdAt: day(40), baseSold: 3210 },
  { id: 'sample-6', shopId: 'sample-grape', name: 'องุ่น Wine-Grade Premium', description: 'สูตรระดับพรีเมียมสำหรับองุ่นคุณภาพสูง', crop: 'grape', price: 299, targetBrix: 20, stressLevel: 65, moistureTarget: 40, published: true, createdAt: day(15), baseSold: 890 },
];

const SAMPLE_REVIEWS: Review[] = [
  ['sample-1', 'คุณสมชาย', 5, 'เมลอนหวานขึ้นจาก 12 เป็น 15 Brix ในรอบเดียว'],
  ['sample-1', 'คุณสมหญิง', 5, 'ทำตามง่าย ตั้งค่าแล้วระบบรดน้ำให้เอง'],
  ['sample-1', 'ฟาร์มบ้านไร่', 4, 'ได้ผลดี แต่ช่วงฝนต้องลดรอบน้ำเอง'],
  ['sample-2', 'คุณวิชัย', 5, 'เก็บเกี่ยวเร็วขึ้นราว 1 สัปดาห์'],
  ['sample-2', 'คุณนภา', 4, 'ดีสำหรับมือใหม่'],
  ['sample-2', 'สวนลุงดำ', 3, 'โตเร็วจริงแต่รสอ่อนไปหน่อย'],
  ['sample-3', 'คุณอร', 5, 'ลูกสีสวย หวานกรอบตามชื่อ'],
  ['sample-3', 'คุณเอก', 5, 'ใช้มา 3 รอบแล้ว ผลคงที่'],
  ['sample-4', 'Berry Fan', 5, 'กลิ่นหอมขึ้นชัดเจน'],
  ['sample-4', 'คุณแพร', 4, 'ต้องคุมแสงดีๆ ถึงจะได้ตามเป้า'],
  ['sample-5', 'คุณบุญมี', 5, 'ผลใหญ่ขึ้นจริง ความหวานไม่ตก'],
  ['sample-5', 'สวนป้าแดง', 4, 'คุ้มราคา'],
  ['sample-6', 'Wine Lover', 5, 'ได้ Brix 20 ตามที่บอก'],
  ['sample-6', 'คุณต้น', 4, 'สูตรละเอียดดี เหมาะกับคนมีประสบการณ์'],
].map(([listingId, userName, rating, comment], i) => ({
  id: `sample-review-${i}`,
  listingId: listingId as string,
  userId: 'sample',
  userName: userName as string,
  rating: rating as number,
  comment: comment as string,
  createdAt: day(30 + i),
}));

const newId = (prefix: string) => `${prefix}_${randomToken(10)}`;

// ---- Shops ----

export const allShops = (): Shop[] => [...SAMPLE_SHOPS, ...read<Shop[]>(K.shops, [])];

export const shopById = (id: string) => allShops().find((s) => s.id === id);

export const shopOf = (ownerId: string) => read<Shop[]>(K.shops, []).find((s) => s.ownerId === ownerId);

export interface ShopInput {
  name: string;
  logo: string;
  description: string;
  province: string;
}

export const saveShop = (ownerId: string, input: ShopInput): Shop => {
  const name = input.name.trim();
  if (name.length < 3 || name.length > 40) throw new Error('ชื่อร้านต้องยาว 3 ถึง 40 ตัวอักษร');
  if (input.description.trim().length > 200) throw new Error('คำอธิบายร้านต้องไม่เกิน 200 ตัวอักษร');
  if (!input.province.trim()) throw new Error('กรุณาเลือกจังหวัด');
  const taken = allShops().some((s) => s.ownerId !== ownerId && s.name.toLowerCase() === name.toLowerCase());
  if (taken) throw new Error('ชื่อร้านนี้มีคนใช้แล้ว');

  const shops = read<Shop[]>(K.shops, []);
  const existing = shops.find((s) => s.ownerId === ownerId);
  const shop: Shop = {
    id: existing?.id ?? `shop_${ownerId}`,
    ownerId,
    name,
    logo: input.logo || '🍈',
    description: input.description.trim(),
    province: input.province.trim(),
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  };
  write(K.shops, existing ? shops.map((s) => (s.ownerId === ownerId ? shop : s)) : [...shops, shop]);
  return shop;
};

// ---- Listings ----

export const allListings = (): Listing[] => [...SAMPLE_LISTINGS, ...read<Listing[]>(K.listings, [])];

export const publicListings = () => allListings().filter((l) => l.published);

export const listingById = (id: string) => allListings().find((l) => l.id === id);

export const listingsOfShop = (shopId: string) => allListings().filter((l) => l.shopId === shopId);

export type ListingInput = Pick<Listing, 'name' | 'description' | 'crop' | 'price' | 'targetBrix' | 'stressLevel' | 'moistureTarget' | 'published'>;

export const saveListing = (ownerId: string, input: ListingInput, id?: string): Listing => {
  const shop = shopOf(ownerId);
  if (!shop) throw new Error('กรุณาตั้งร้านก่อนลงขายสูตร');
  if (!input.name.trim()) throw new Error('กรุณาใส่ชื่อสูตร');
  if (!Number.isFinite(input.price) || input.price < PRICE_MIN || input.price > PRICE_MAX) {
    throw new Error(`ราคาต้องอยู่ระหว่าง ฿${PRICE_MIN} ถึง ฿${PRICE_MAX}`);
  }
  const listings = read<Listing[]>(K.listings, []);
  const existing = id ? listings.find((l) => l.id === id) : undefined;
  if (id && (!existing || existing.shopId !== shop.id)) throw new Error('แก้ไขได้เฉพาะสูตรของร้านคุณ');

  const listing: Listing = {
    ...input,
    name: input.name.trim(),
    description: input.description.trim(),
    id: existing?.id ?? newId('lst'),
    shopId: shop.id,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  };
  write(K.listings, existing ? listings.map((l) => (l.id === listing.id ? listing : l)) : [...listings, listing]);
  return listing;
};

export const deleteListing = (ownerId: string, id: string) => {
  const shop = shopOf(ownerId);
  write(K.listings, read<Listing[]>(K.listings, []).filter((l) => !(l.id === id && l.shopId === shop?.id)));
};

// ---- Reviews ----

export const reviewsOf = (listingId: string): Review[] =>
  [...SAMPLE_REVIEWS, ...read<Review[]>(K.reviews, [])]
    .filter((r) => r.listingId === listingId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export const hasBought = (userId: string, listingId: string) =>
  listOrders(userId).some((o) => o.items.some((i) => i.id === listingId));

// Only a buyer can review, once per listing (a second review replaces the first).
export const saveReview = (userId: string, userName: string, listingId: string, rating: number, comment: string): Review => {
  const listing = listingById(listingId);
  if (!listing) throw new Error('ไม่พบสูตรนี้');
  if (shopById(listing.shopId)?.ownerId === userId) throw new Error('รีวิวสูตรของร้านตัวเองไม่ได้');
  if (!hasBought(userId, listingId)) throw new Error('รีวิวได้เฉพาะผู้ที่ซื้อสูตรนี้แล้ว');
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new Error('ให้คะแนน 1 ถึง 5 ดาว');
  if (comment.trim().length > 300) throw new Error('รีวิวต้องไม่เกิน 300 ตัวอักษร');

  const review: Review = {
    id: newId('rev'),
    listingId,
    userId,
    userName,
    rating,
    comment: comment.trim(),
    createdAt: new Date().toISOString(),
  };
  const others = read<Review[]>(K.reviews, []).filter((r) => !(r.listingId === listingId && r.userId === userId));
  write(K.reviews, [...others, review]);
  return review;
};

// ---- Views, sales and stats ----

export const addView = (listingId: string) => {
  const views = read<Record<string, number>>(K.views, {});
  write(K.views, { ...views, [listingId]: (views[listingId] ?? 0) + 1 });
};

export const viewsOf = (listingId: string) => read<Record<string, number>>(K.views, {})[listingId] ?? 0;

export const salesOf = (listingId: string) => read<Sale[]>(K.sales, []).filter((s) => s.listingId === listingId);

// Called by checkout so sellers see the sale in their shop.
export const recordSales = (order: Order) => {
  const sales = read<Sale[]>(K.sales, []);
  const next = order.items.flatMap((item) => {
    const listing = listingById(item.id);
    return listing
      ? [{ listingId: listing.id, shopId: listing.shopId, buyerId: order.userId, price: item.price, orderId: order.id, createdAt: order.createdAt }]
      : [];
  });
  write(K.sales, [...sales, ...next]);
};

export interface ListingStats {
  rating: number;
  reviews: number;
  sold: number;
  revenue: number;
  views: number;
  // Index 0 is 5 stars, index 4 is 1 star.
  distribution: [number, number, number, number, number];
}

export const statsOf = (listing: Listing): ListingStats => {
  const reviews = reviewsOf(listing.id);
  const sales = salesOf(listing.id);
  const distribution: ListingStats['distribution'] = [0, 0, 0, 0, 0];
  reviews.forEach((r) => distribution[5 - r.rating]++);
  const rating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  return {
    rating: Math.round(rating * 10) / 10,
    reviews: reviews.length,
    sold: (listing.baseSold ?? 0) + sales.length,
    revenue: sales.reduce((s, x) => s + x.price, 0),
    views: viewsOf(listing.id),
    distribution,
  };
};

// ---- Follows ----

const follows = () => read<Record<string, string[]>>(K.follows, {});

export const isFollowing = (userId: string, shopId: string) => (follows()[userId] ?? []).includes(shopId);

export const toggleFollow = (userId: string, shopId: string) => {
  const all = follows();
  const mine = all[userId] ?? [];
  const next = mine.includes(shopId) ? mine.filter((id) => id !== shopId) : [...mine, shopId];
  write(K.follows, { ...all, [userId]: next });
  return next.includes(shopId);
};

export const followersOf = (shopId: string) => Object.values(follows()).filter((ids) => ids.includes(shopId)).length;

export const shopStats = (shopId: string) => {
  const listings = listingsOfShop(shopId).filter((l) => l.published);
  const stats = listings.map(statsOf);
  const rated = stats.filter((s) => s.reviews > 0);
  const reviewCount = rated.reduce((s, x) => s + x.reviews, 0);
  return {
    products: listings.length,
    sold: stats.reduce((s, x) => s + x.sold, 0),
    revenue: stats.reduce((s, x) => s + x.revenue, 0),
    rating: reviewCount ? Math.round((rated.reduce((s, x) => s + x.rating * x.reviews, 0) / reviewCount) * 10) / 10 : 0,
    reviews: reviewCount,
    followers: followersOf(shopId),
  };
};

// ---- Search ----

export type SortKey = 'popular' | 'newest' | 'rating' | 'price-asc' | 'price-desc';

export const SORT_LABEL: Record<SortKey, string> = {
  popular: 'ขายดี',
  newest: 'ใหม่ล่าสุด',
  rating: 'คะแนนสูง',
  'price-asc': 'ราคาต่ำไปสูง',
  'price-desc': 'ราคาสูงไปต่ำ',
};

export interface SearchOptions {
  query?: string;
  crop?: string;
  only?: Set<string>;
  sort?: SortKey;
}

export const searchListings = (listings: Listing[], { query = '', crop = 'all', only, sort = 'popular' }: SearchOptions) => {
  const q = query.trim().toLowerCase();
  const rows = listings
    .filter((l) => crop === 'all' || l.crop === crop)
    .filter((l) => !only || only.has(l.id))
    .filter((l) => {
      if (!q) return true;
      const shop = shopById(l.shopId);
      return [l.name, l.description, shop?.name ?? ''].some((t) => t.toLowerCase().includes(q));
    })
    .map((l) => ({ listing: l, stats: statsOf(l) }));

  const by: Record<SortKey, (a: (typeof rows)[number], b: (typeof rows)[number]) => number> = {
    popular: (a, b) => b.stats.sold - a.stats.sold,
    newest: (a, b) => b.listing.createdAt.localeCompare(a.listing.createdAt),
    rating: (a, b) => b.stats.rating - a.stats.rating || b.stats.reviews - a.stats.reviews,
    'price-asc': (a, b) => a.listing.price - b.listing.price,
    'price-desc': (a, b) => b.listing.price - a.listing.price,
  };
  return rows.sort(by[sort]);
};

export const PROVINCES = [
  'กรุงเทพมหานคร', 'เชียงใหม่', 'เชียงราย', 'ขอนแก่น', 'นครปฐม', 'นครราชสีมา', 'ราชบุรี', 'สระบุรี',
  'กาญจนบุรี', 'จันทบุรี', 'ชลบุรี', 'สุพรรณบุรี', 'นครสวรรค์', 'อุดรธานี', 'สงขลา', 'อื่นๆ',
];

export const SHOP_LOGOS = ['🍈', '🍅', '🍓', '🍇', '🍉', '🍎', '🍊', '🍋', '🍌', '🍍', '🥭', '🥒'];

// ---- What a recipe does, as a schedule a farmer can read ----

// Derived from the recipe's own targets, so every listing shows the same
// kind of water and fertiliser plan the controller will follow.
export const scheduleOf = (l: Pick<Listing, 'targetBrix' | 'stressLevel' | 'moistureTarget'>) => {
  const rounds = l.moistureTarget >= 55 ? 3 : l.moistureTarget >= 40 ? 2 : 1;
  const dryDays = l.stressLevel >= 60 ? 10 : l.stressLevel >= 40 ? 5 : 0;
  return [
    { label: 'รดน้ำ', value: `วันละ ${rounds} รอบ รักษาความชื้นดิน ${l.moistureTarget}%` },
    { label: 'ช่วงเร่งหวาน', value: dryDays ? `ลดน้ำ ${dryDays} วันก่อนเก็บ (Stress ${l.stressLevel}%)` : 'ไม่ลดน้ำ เน้นการเติบโต' },
    { label: 'ปุ๋ย', value: l.stressLevel >= 50 ? 'ช่วงติดผลเน้นโพแทสเซียม (K) สูง' : 'สูตรเสมอ ให้ไนโตรเจน (N) ช่วงสร้างใบ' },
    { label: 'เป้าเก็บเกี่ยว', value: `เมื่อ Brix ถึง ${l.targetBrix}°` },
  ];
};

// ---- Chat between a buyer and a shop ----

export interface ChatMessage {
  id: string;
  threadId: string;
  from: 'buyer' | 'seller';
  name: string;
  text: string;
  createdAt: string;
  /** Sent by the shop's automatic reply, not typed by a person. */
  auto?: boolean;
}

export const threadIdOf = (shopId: string, buyerId: string) => `${shopId}|${buyerId}`;

const allMessages = () => read<ChatMessage[]>('market.chat', []);

export const messagesOf = (threadId: string) => allMessages().filter((m) => m.threadId === threadId);

export const sendMessage = (threadId: string, from: ChatMessage['from'], name: string, text: string): ChatMessage => {
  const body = text.trim();
  if (!body) throw new Error('พิมพ์ข้อความก่อนส่ง');
  if (body.length > 500) throw new Error('ข้อความยาวเกิน 500 ตัวอักษร');
  const msg: ChatMessage = { id: newId('msg'), threadId, from, name, text: body, createdAt: new Date().toISOString() };
  const next = [...allMessages(), msg];

  // Sample shops have nobody behind them, so they answer the first message
  // with an automatic reply, the way a shop's auto-reply setting works.
  const shop = shopById(threadId.split('|')[0]);
  if (from === 'buyer' && shop?.sample && !messagesOf(threadId).some((m) => m.auto)) {
    next.push({
      id: newId('msg'),
      threadId,
      from: 'seller',
      name: shop.name,
      text: `สวัสดีค่ะ ขอบคุณที่ทักร้าน ${shop.name} ร้านนี้เป็นร้านตัวอย่าง ข้อความนี้ตอบอัตโนมัติ`,
      createdAt: new Date(Date.now() + 1).toISOString(),
      auto: true,
    });
  }
  write('market.chat', next);
  return msg;
};

// One row per buyer who wrote to the shop, newest first.
export const threadsOfShop = (shopId: string) => {
  const byThread = new Map<string, ChatMessage[]>();
  allMessages()
    .filter((m) => m.threadId.startsWith(`${shopId}|`))
    .forEach((m) => byThread.set(m.threadId, [...(byThread.get(m.threadId) ?? []), m]));
  return [...byThread.entries()]
    .map(([threadId, msgs]) => ({
      threadId,
      buyerName: msgs.find((m) => m.from === 'buyer')?.name ?? 'ผู้ซื้อ',
      last: msgs[msgs.length - 1],
      waiting: msgs[msgs.length - 1].from === 'buyer',
    }))
    .sort((a, b) => b.last.createdAt.localeCompare(a.last.createdAt));
};
