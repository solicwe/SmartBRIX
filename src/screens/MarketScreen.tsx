import { useState } from 'react';
import { ArrowUpDown, BadgeCheck, Check, Heart, PackageOpen, Search, ShoppingCart, X } from 'lucide-react';
import { toast } from 'sonner';
import CartModal from '@/components/CartModal';
import ListingCard, { type BuyState } from '@/components/market/ListingCard';
import ListingDetail from '@/components/market/ListingDetail';
import ShopSheet from '@/components/market/ShopSheet';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { read, write } from '@/lib/backend/store';
import { cropById } from '@/lib/crops';
import {
  allShops,
  isFollowing,
  publicListings,
  searchListings,
  shopById,
  shopOf,
  shopStats,
  SORT_LABEL,
  toggleFollow,
  type Listing,
  type SortKey,
} from '@/lib/backend/market';

const MarketScreen = () => {
  const { user } = useAuth();
  const { items: cart, count, owned, add, remove } = useCart();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState<SortKey>('popular');
  const [showCart, setShowCart] = useState(false);
  const [openListing, setOpenListing] = useState<Listing | null>(null);
  const [openShop, setOpenShop] = useState<string | null>(null);
  // Market data lives in storage; bump this after a change to read it again.
  const [, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);

  // Favourites are per account and outlive the tab, same as the cart.
  const favouritesKey = `favourites.${user?.id ?? 'anon'}`;
  const [favourites, setFavourites] = useState<string[]>(() => read<string[]>(favouritesKey, []));
  const myShop = user ? shopOf(user.id) : undefined;

  const listings = publicListings();
  const crops = [...new Set(listings.map((l) => l.crop))];
  const only = filter === 'fav' ? new Set(favourites) : filter === 'owned' ? owned : undefined;
  const results = searchListings(listings, { query, crop: only || filter === 'all' ? 'all' : filter, only, sort });
  const shops = allShops()
    .filter((s) => shopStats(s.id).products > 0)
    .sort((a, b) => shopStats(b.id).sold - shopStats(a.id).sold);

  const buyState = (l: Listing): BuyState => {
    if (myShop && l.shopId === myShop.id) return 'mine';
    if (owned.has(l.id)) return 'owned';
    if (cart.some((i) => i.id === l.id)) return 'in-cart';
    return 'buy';
  };

  const toggleFavourite = (id: string) => {
    const was = favourites.includes(id);
    const next = was ? favourites.filter((x) => x !== id) : [...favourites, id];
    setFavourites(next);
    write(favouritesKey, next);
    toast.success(was ? 'เอาออกจากรายการถูกใจแล้ว' : 'เพิ่มในรายการถูกใจแล้ว');
  };

  const addToCart = (l: Listing) => {
    const state = buyState(l);
    if (state === 'mine') return toast.info('นี่คือสูตรของร้านคุณ ซื้อเองไม่ได้');
    if (state === 'owned') return toast.info('คุณซื้อสูตรนี้แล้ว', { description: 'เปิดสูตรเพื่อใช้กับกระถาง' });
    if (state === 'in-cart') return toast.info('สูตรนี้อยู่ในตะกร้าแล้ว');
    add({ id: l.id, name: l.name, crop: l.crop, price: l.price });
    toast.success(`เพิ่ม "${l.name}" ลงตะกร้าแล้ว`);
  };

  const buyNow = (l: Listing) => {
    if (buyState(l) === 'buy') add({ id: l.id, name: l.name, crop: l.crop, price: l.price });
    setOpenListing(null);
    setShowCart(true);
  };

  const follow = (shopId: string) => {
    if (!user) return;
    const now = toggleFollow(user.id, shopId);
    toast.success(now ? 'ติดตามร้านแล้ว' : 'เลิกติดตามร้านแล้ว');
    refresh();
  };

  const chips: { id: string; label: string; icon?: 'heart' | 'check'; emoji?: string }[] = [
    { id: 'all', label: 'ทั้งหมด' },
    { id: 'fav', icon: 'heart', label: `ถูกใจ (${favourites.length})` },
    { id: 'owned', icon: 'check', label: `ซื้อแล้ว (${owned.size})` },
    ...crops.map((c) => ({ id: c, emoji: cropById(c).emoji, label: cropById(c).name })),
  ];

  return (
    <div className="flex flex-col min-h-screen pb-24 bg-background">
      <header className="sticky top-0 z-30 bg-gradient-to-r from-primary to-accent px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="search"
              placeholder="ค้นหาสูตร ร้าน หรือพืช..."
              aria-label="ค้นหาสูตรปลูก"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-white text-foreground placeholder:text-muted-foreground focus:outline-none shadow-sm"
            />
            {query && (
              <button onClick={() => setQuery('')} aria-label="ล้างคำค้นหา" className="absolute right-2 top-1/2 -translate-y-1/2 p-1">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            )}
          </div>
          <button onClick={() => setShowCart(true)} aria-label={`ตะกร้า ${count} รายการ`} className="relative p-2 rounded-lg bg-white/20 text-white">
            <ShoppingCart className="w-5 h-5" />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-alert text-white text-xs flex items-center justify-center font-bold">{count}</span>
            )}
          </button>
        </div>
      </header>

      {/* Shops */}
      {!query && filter === 'all' && (
        <section className="pt-3">
          <h2 className="px-4 mb-2 text-sm font-semibold text-foreground">ร้านแนะนำ</h2>
          <div className="flex gap-3 overflow-x-auto hide-scrollbar px-4 pb-1">
            {shops.map((s) => (
              <button key={s.id} onClick={() => setOpenShop(s.id)} className="w-20 shrink-0 text-center">
                <div className={`w-14 h-14 mx-auto rounded-full bg-card shadow-soft-sm flex items-center justify-center text-3xl ${s.id === myShop?.id ? 'ring-2 ring-primary' : ''}`}>{s.logo}</div>
                <p className="mt-1 text-[11px] text-foreground line-clamp-1">{s.id === myShop?.id ? 'ร้านของฉัน' : s.name}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Filters */}
      <div className="px-4 py-3 flex gap-2 overflow-x-auto hide-scrollbar">
        {chips.map((c) => (
          <button
            key={c.id}
            onClick={() => setFilter(c.id)}
            aria-pressed={filter === c.id}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              filter === c.id ? 'bg-primary text-primary-foreground shadow-md' : 'bg-card border border-border text-foreground hover:bg-muted'
            }`}
          >
            {c.icon === 'heart' && <Heart className="w-4 h-4 inline -mt-0.5 mr-1.5" />}
            {c.icon === 'check' && <Check className="w-4 h-4 inline -mt-0.5 mr-1.5" />}
            {c.emoji && <span className="mr-1.5">{c.emoji}</span>}
            {c.label}
          </button>
        ))}
      </div>

      <div className="px-4 pb-2 flex items-center justify-between">
        <p className="text-xs text-muted-foreground">พบ {results.length} สูตร</p>
        <label className="flex items-center gap-1.5 text-xs text-foreground">
          <ArrowUpDown className="w-3.5 h-3.5 text-muted-foreground" />
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="เรียงตาม" className="bg-transparent font-medium focus:outline-none">
            {(Object.keys(SORT_LABEL) as SortKey[]).map((k) => (
              <option key={k} value={k}>
                {SORT_LABEL[k]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <section className="px-3 py-1">
        {results.length === 0 ? (
          <div className="text-center py-14 px-6">
            <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
              {filter === 'fav' ? <Heart className="w-7 h-7" /> : filter === 'owned' ? <PackageOpen className="w-7 h-7" /> : <Search className="w-7 h-7" />}
            </div>
            <p className="font-medium text-foreground">
              {filter === 'fav' ? 'ยังไม่มีสูตรที่ถูกใจ' : filter === 'owned' ? 'ยังไม่ได้ซื้อสูตร' : 'ไม่พบสูตรที่ค้นหา'}
            </p>
            <button
              onClick={() => {
                setQuery('');
                setFilter('all');
              }}
              className="mt-3 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium"
            >
              ดูสูตรทั้งหมด
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {results.map(({ listing, stats }) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                stats={stats}
                shop={shopById(listing.shopId)}
                favourite={favourites.includes(listing.id)}
                buyState={buyState(listing)}
                onOpen={() => setOpenListing(listing)}
                onFavourite={() => toggleFavourite(listing.id)}
                onAdd={() => addToCart(listing)}
              />
            ))}
          </div>
        )}
      </section>

      {openShop && (
        <ShopSheet
          shopId={openShop}
          following={!!user && isFollowing(user.id, openShop)}
          isFavourite={(id) => favourites.includes(id)}
          buyState={buyState}
          onClose={() => setOpenShop(null)}
          onFollow={() => follow(openShop)}
          onOpenListing={(l) => {
            setOpenShop(null);
            setOpenListing(l);
          }}
          onFavourite={toggleFavourite}
          onAdd={addToCart}
        />
      )}

      {openListing && (
        <ListingDetail
          listing={openListing}
          favourite={favourites.includes(openListing.id)}
          following={!!user && isFollowing(user.id, openListing.shopId)}
          buyState={buyState(openListing)}
          onClose={() => setOpenListing(null)}
          onFavourite={() => toggleFavourite(openListing.id)}
          onFollow={() => follow(openListing.shopId)}
          onAdd={() => addToCart(openListing)}
          onBuyNow={() => buyNow(openListing)}
          onOpenShop={() => {
            const id = openListing.shopId;
            setOpenListing(null);
            setOpenShop(id);
          }}
          onOpenListing={setOpenListing}
          onChanged={refresh}
        />
      )}

      <CartModal
        isOpen={showCart}
        onClose={() => setShowCart(false)}
        items={cart}
        onRemoveItem={(id) => {
          remove(id);
          toast.success('ลบออกจากตะกร้าแล้ว');
        }}
      />
    </div>
  );
};

export default MarketScreen;
