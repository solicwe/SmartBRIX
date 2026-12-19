import { useEffect, useState } from 'react';
import { ChevronRight, Droplets, MessageCircle, Heart, Share2, ShoppingCart, Sparkles, Star, Target, X, Zap } from 'lucide-react';
import { toast } from 'sonner';
import CropMark from '@/components/CropMark';
import { useAuth } from '@/hooks/useAuth';
import { useFarm } from '@/hooks/useFarm';
import { addLog, setTargetBrix } from '@/lib/backend/farm';
import {
  addView,
  publicListings,
  reviewsOf,
  saveReview,
  scheduleOf,
  threadIdOf,
  shopById,
  shopStats,
  statsOf,
  type Listing,
} from '@/lib/backend/market';
import ChatSheet from './ChatSheet';
import { compact, discountPercent, type BuyState } from './ListingCard';

interface ListingDetailProps {
  listing: Listing;
  favourite: boolean;
  following: boolean;
  buyState: BuyState;
  onClose: () => void;
  onFavourite: () => void;
  onFollow: () => void;
  onAdd: () => void;
  onBuyNow: () => void;
  onOpenShop: () => void;
  onOpenListing: (listing: Listing) => void;
  onChanged: () => void;
}

const Stars = ({ value, size = 'w-3.5 h-3.5' }: { value: number; size?: string }) => (
  <span className="flex items-center gap-0.5" aria-label={`${value} ดาว`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <Star key={i} className={`${size} ${i <= Math.round(value) ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/30'}`} />
    ))}
  </span>
);

const ListingDetail = (props: ListingDetailProps) => {
  const { listing, favourite, following, buyState, onClose, onFavourite, onFollow, onAdd, onBuyNow, onOpenShop, onOpenListing, onChanged } = props;
  const { user } = useAuth();
  const { farm, update } = useFarm();
  const [showAll, setShowAll] = useState(false);
  const [myRating, setMyRating] = useState(0);
  const [myComment, setMyComment] = useState('');
  const [potId, setPotId] = useState(farm.pots[0]?.id ?? '');
  const [chatOpen, setChatOpen] = useState(false);

  // Count one view each time a buyer opens the listing (shown to the seller).
  useEffect(() => {
    addView(listing.id);
    setShowAll(false);
    setMyRating(0);
    setMyComment('');
  }, [listing.id]);

  const shop = shopById(listing.shopId);
  const stats = statsOf(listing);
  const reviews = reviewsOf(listing.id);
  const mine = reviews.find((r) => r.userId === user?.id);
  const sStats = shop ? shopStats(shop.id) : null;
  const off = discountPercent(listing);
  const related = publicListings()
    .filter((l) => l.id !== listing.id && (l.crop === listing.crop || l.shopId === listing.shopId))
    .slice(0, 6);

  const share = async () => {
    const text = `${listing.name} ฿${listing.price} จากร้าน ${shop?.name ?? ''} ใน SmartBrix`;
    try {
      if (navigator.share) await navigator.share({ title: listing.name, text, url: window.location.href });
      else {
        await navigator.clipboard.writeText(`${text} ${window.location.href}`);
        toast.success('คัดลอกลิงก์แล้ว');
      }
    } catch {
      // The user closed the share sheet.
    }
  };

  const submitReview = () => {
    if (!user) return;
    try {
      saveReview(user.id, user.name, listing.id, myRating, myComment);
      toast.success(mine ? 'แก้ไขรีวิวแล้ว' : 'ขอบคุณสำหรับรีวิว');
      setMyRating(0);
      setMyComment('');
      onChanged();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const applyToPot = () => {
    const pot = farm.pots.find((p) => p.id === potId);
    if (!pot) return;
    try {
      update((f) => addLog(setTargetBrix(f, pot.id, listing.targetBrix), `ใช้สูตร "${listing.name}" กับ ${pot.name} (เป้า ${listing.targetBrix}°Bx)`));
      toast.success(`ใช้สูตรกับ ${pot.name} แล้ว`, { description: `ตั้งเป้า Brix เป็น ${listing.targetBrix}°` });
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const maxBar = Math.max(1, ...stats.distribution);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div role="dialog" aria-label={listing.name} className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 bg-card pt-3 pb-2 z-10">
          <div className="w-12 h-1.5 bg-muted rounded-full mx-auto" />
        </div>

        {/* Hero */}
        <div className="relative h-44 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
          <CropMark crop={listing.crop} size="lg" className="scale-150" />
          <button onClick={onClose} aria-label="ปิด" className="absolute top-3 right-3 p-2 rounded-full bg-white/80 hover:bg-white">
            <X className="w-5 h-5 text-foreground" />
          </button>
          <div className="absolute top-3 left-3 flex gap-2">
            {off > 0 && <span className="px-2 py-1 bg-alert text-white text-sm font-bold rounded-lg">ลด {off}%</span>}
            {stats.sold >= 2000 && (
              <span className="px-2 py-1 bg-accent text-white text-sm font-bold rounded-lg flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" /> ขายดี
              </span>
            )}
          </div>
          <div className="absolute bottom-3 right-3 flex gap-2">
            <button onClick={onFavourite} aria-pressed={favourite} aria-label="ถูกใจ" className="p-2 rounded-full bg-white/80 hover:bg-white">
              <Heart className={`w-5 h-5 ${favourite ? 'fill-alert text-alert' : 'text-muted-foreground'}`} />
            </button>
            <button onClick={share} aria-label="แชร์" className="p-2 rounded-full bg-white/80 hover:bg-white">
              <Share2 className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* Title and price */}
          <div>
            <h2 className="text-xl font-bold text-foreground leading-tight">{listing.name}</h2>
            <a href="#reviews" className="flex items-center gap-2 mt-2 text-sm">
              {stats.reviews > 0 ? (
                <>
                  <Stars value={stats.rating} />
                  <span className="font-medium text-foreground">{stats.rating.toFixed(1)}</span>
                  <span className="text-muted-foreground underline">{stats.reviews} รีวิว</span>
                </>
              ) : (
                <span className="text-muted-foreground">ยังไม่มีรีวิว</span>
              )}
              <span className="text-muted-foreground">· ขายแล้ว {compact(stats.sold)}</span>
            </a>
            <div className="flex items-baseline gap-2 mt-3">
              <span className="text-3xl font-bold text-alert">฿{listing.price}</span>
              {off > 0 && <span className="text-lg text-muted-foreground line-through">฿{listing.originalPrice}</span>}
            </div>
          </div>

          {/* Shop */}
          {shop && sStats && (
            <div className="p-3 rounded-xl bg-muted/50">
              <button onClick={onOpenShop} className="flex items-center gap-3 w-full text-left">
                <div className="w-11 h-11 rounded-full bg-card flex items-center justify-center text-2xl shrink-0">{shop.logo}</div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-foreground truncate">{shop.name}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {shop.province} · {sStats.products} สูตร{sStats.reviews ? ` · ★ ${sStats.rating.toFixed(1)}` : ''} · {sStats.followers} ผู้ติดตาม
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
              <div className="grid grid-cols-3 gap-2 mt-3">
                {buyState !== 'mine' ? (
                  <button onClick={() => setChatOpen(true)} className="py-1.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center justify-center gap-1">
                    <MessageCircle className="w-4 h-4" /> แชท
                  </button>
                ) : (
                  <span />
                )}
                <button onClick={onOpenShop} className="py-1.5 rounded-lg border border-primary text-primary text-sm font-medium">
                  ดูร้าน
                </button>
                {buyState !== 'mine' && (
                  <button
                    onClick={onFollow}
                    aria-pressed={following}
                    className={`py-1.5 rounded-lg border text-sm font-medium ${following ? 'border-primary bg-primary/10 text-primary' : 'border-primary text-primary'}`}
                  >
                    {following ? 'ติดตามแล้ว' : 'ติดตาม'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* What the recipe sets */}
          <div className="premium-card p-4">
            <h3 className="font-semibold text-foreground mb-3">สิ่งที่ได้รับ: ค่าตั้งและตารางน้ำ/ปุ๋ย</h3>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-xl bg-primary/5">
                <Target className="w-4 h-4 text-primary mx-auto" />
                <p className="font-bold text-foreground">{listing.targetBrix}°Bx</p>
                <p className="text-[11px] text-muted-foreground">เป้าความหวาน</p>
              </div>
              <div className="p-2 rounded-xl bg-harvest/5">
                <Sparkles className="w-4 h-4 text-harvest mx-auto" />
                <p className="font-bold text-foreground">{listing.stressLevel}%</p>
                <p className="text-[11px] text-muted-foreground">ระดับ Stress</p>
              </div>
              <div className="p-2 rounded-xl bg-accent/5">
                <Droplets className="w-4 h-4 text-accent mx-auto" />
                <p className="font-bold text-foreground">{listing.moistureTarget}%</p>
                <p className="text-[11px] text-muted-foreground">ความชื้นดิน</p>
              </div>
            </div>
            <ul className="mt-3 space-y-1.5">
              {scheduleOf(listing).map((row) => (
                <li key={row.label} className="flex gap-2 text-sm">
                  <span className="w-24 shrink-0 text-muted-foreground">{row.label}</span>
                  <span className="text-foreground">{row.value}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground mt-3">สินค้าดิจิทัล ซื้อครั้งเดียว ใช้กับกระถางในฟาร์มได้ทันทีหลังชำระ</p>
          </div>

          <div className="premium-card p-4">
            <h3 className="font-semibold text-foreground mb-2">รายละเอียดสูตร</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{listing.description || '-'}</p>
          </div>

          {/* Use it, once bought */}
          {buyState === 'owned' && (
            <div className="premium-card p-4 border border-primary/30">
              <h3 className="font-semibold text-foreground mb-2">ใช้สูตรนี้กับกระถาง</h3>
              <div className="flex gap-2">
                <select value={potId} onChange={(e) => setPotId(e.target.value)} aria-label="เลือกกระถาง" className="flex-1 px-3 py-2.5 rounded-xl bg-muted text-sm">
                  {farm.pots.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (เป้าตอนนี้ {p.targetBrix}°)
                    </option>
                  ))}
                </select>
                <button onClick={applyToPot} disabled={!potId} className="px-4 rounded-xl bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50">
                  ใช้สูตร
                </button>
              </div>
            </div>
          )}

          {/* Reviews */}
          <div id="reviews" className="premium-card p-4 scroll-mt-12">
            <h3 className="font-semibold text-foreground mb-3">คะแนนและรีวิว</h3>
            {stats.reviews > 0 ? (
              <div className="flex gap-4 items-center mb-4">
                <div className="text-center">
                  <p className="text-4xl font-bold text-foreground">{stats.rating.toFixed(1)}</p>
                  <Stars value={stats.rating} />
                  <p className="text-xs text-muted-foreground mt-1">{stats.reviews} รีวิว</p>
                </div>
                <div className="flex-1 space-y-1">
                  {stats.distribution.map((n, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <span className="w-6 text-muted-foreground">{5 - i}★</span>
                      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full bg-amber-400" style={{ width: `${(n / maxBar) * 100}%` }} />
                      </div>
                      <span className="w-5 text-right text-muted-foreground">{n}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground mb-3">ยังไม่มีรีวิว</p>
            )}

            {buyState === 'owned' && (
              <div className="mb-4 p-3 rounded-xl bg-primary/5">
                <p className="text-sm font-medium text-foreground mb-2">{mine ? 'แก้ไขรีวิวของคุณ' : 'รีวิวสูตรนี้ (ผู้ซื้อเท่านั้น)'}</p>
                <div className="flex gap-1 mb-2" role="radiogroup" aria-label="ให้คะแนน">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button key={i} role="radio" aria-checked={myRating === i} aria-label={`${i} ดาว`} onClick={() => setMyRating(i)}>
                      <Star className={`w-7 h-7 ${i <= myRating ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/40'}`} />
                    </button>
                  ))}
                </div>
                <textarea
                  value={myComment}
                  onChange={(e) => setMyComment(e.target.value.slice(0, 300))}
                  placeholder="ผลที่ได้เป็นอย่างไร เช่น Brix ขึ้นเท่าไหร่"
                  rows={2}
                  className="w-full px-3 py-2 rounded-xl bg-card border border-border text-sm resize-none"
                />
                <button onClick={submitReview} disabled={!myRating} className="mt-2 w-full py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50">
                  ส่งรีวิว
                </button>
              </div>
            )}

            <div className="space-y-3">
              {(showAll ? reviews : reviews.slice(0, 3)).map((r) => (
                <div key={r.id} className="p-3 rounded-xl bg-muted/50">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-foreground text-sm">
                      {r.userName}
                      {r.userId !== 'sample' && <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary">ซื้อแล้ว</span>}
                    </span>
                    <Stars value={r.rating} size="w-3 h-3" />
                  </div>
                  {r.comment && <p className="text-sm text-muted-foreground">{r.comment}</p>}
                  <p className="text-xs text-muted-foreground mt-1">{new Date(r.createdAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
              ))}
            </div>
            {reviews.length > 3 && (
              <button onClick={() => setShowAll(!showAll)} className="w-full mt-3 text-sm text-primary font-medium">
                {showAll ? 'แสดงน้อยลง' : `ดูรีวิวทั้งหมด ${reviews.length} รายการ`}
              </button>
            )}
          </div>

          {/* Related */}
          {related.length > 0 && (
            <div>
              <h3 className="font-semibold text-foreground mb-2">สูตรที่คล้ายกัน</h3>
              <div className="flex gap-2 overflow-x-auto hide-scrollbar -mx-1 px-1 pb-1">
                {related.map((l) => (
                  <button key={l.id} onClick={() => onOpenListing(l)} className="w-32 shrink-0 premium-card p-2 text-left">
                    <div className="h-16 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mb-1.5">
                      <CropMark crop={l.crop} size="md" />
                    </div>
                    <p className="text-xs font-medium text-foreground line-clamp-2 leading-tight min-h-[2rem]">{l.name}</p>
                    <p className="text-sm font-bold text-alert flex items-center justify-between">
                      ฿{l.price} <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Buy bar */}
          <div className="sticky bottom-0 bg-card pt-3 pb-2 border-t border-border -mx-5 px-5">
            {buyState === 'mine' ? (
              <p className="text-center text-sm text-muted-foreground py-3">นี่คือสูตรของร้านคุณ แก้ไขได้ในแท็บ "สร้างสูตร"</p>
            ) : buyState === 'owned' ? (
              <p className="text-center text-sm text-primary font-medium py-3">คุณซื้อสูตรนี้แล้ว ใช้กับกระถางได้จากด้านบน</p>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={onAdd}
                  disabled={buyState === 'in-cart'}
                  className="flex-1 py-3 rounded-xl border-2 border-primary text-primary font-medium flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {buyState === 'in-cart' ? 'อยู่ในตะกร้า' : 'เพิ่มลงตะกร้า'}
                </button>
                <button onClick={onBuyNow} className="flex-1 btn-gradient flex items-center justify-center gap-2">
                  ซื้อเลย ฿{listing.price}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {chatOpen && shop && user && (
        <ChatSheet
          threadId={threadIdOf(shop.id, user.id)}
          as="buyer"
          myName={user.name}
          title={shop.name}
          subtitle={`เรื่อง: ${listing.name}`}
          logo={shop.logo}
          onClose={() => setChatOpen(false)}
        />
      )}
    </div>
  );
};

export default ListingDetail;
