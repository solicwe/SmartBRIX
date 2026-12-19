import { useState } from 'react';
import { MapPin, MessageCircle, Star, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import ChatSheet from './ChatSheet';
import { listingsOfShop, shopById, shopStats, statsOf, threadIdOf, type Listing } from '@/lib/backend/market';
import ListingCard, { compact, type BuyState } from './ListingCard';

interface ShopSheetProps {
  shopId: string;
  following: boolean;
  isFavourite: (id: string) => boolean;
  buyState: (listing: Listing) => BuyState;
  onClose: () => void;
  onFollow: () => void;
  onOpenListing: (listing: Listing) => void;
  onFavourite: (id: string) => void;
  onAdd: (listing: Listing) => void;
}

// A seller's storefront: who they are, how they do, and everything they sell.
const ShopSheet = ({ shopId, following, isFavourite, buyState, onClose, onFollow, onOpenListing, onFavourite, onAdd }: ShopSheetProps) => {
  const { user } = useAuth();
  const [chatOpen, setChatOpen] = useState(false);
  const shop = shopById(shopId);
  if (!shop) return null;
  const mine = shop.ownerId === user?.id;
  const stats = shopStats(shop.id);
  const listings = listingsOfShop(shop.id).filter((l) => l.published);
  const since = new Date(shop.createdAt).toLocaleDateString('th-TH', { month: 'short', year: 'numeric' });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div role="dialog" aria-label={`ร้าน ${shop.name}`} className="relative w-full max-w-lg bg-background rounded-t-3xl shadow-2xl animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-primary to-accent px-5 pt-3 pb-5 text-white">
          <div className="w-12 h-1.5 bg-white/40 rounded-full mx-auto mb-3" />
          <div className="flex items-start gap-3">
            <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center text-4xl shrink-0">{shop.logo}</div>
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold truncate">{shop.name}</h2>
              <p className="text-sm text-white/85 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {shop.province} · เปิดร้าน {since}
              </p>
              {shop.sample && <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full bg-white/20">ร้านตัวอย่าง</span>}
            </div>
            <button onClick={onClose} aria-label="ปิด" className="p-2 rounded-full bg-white/20 hover:bg-white/30">
              <X className="w-5 h-5" />
            </button>
          </div>
          {shop.description && <p className="text-sm text-white/90 mt-3">{shop.description}</p>}
          {!mine && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                onClick={onFollow}
                aria-pressed={following}
                className={`py-2.5 rounded-xl font-medium transition-colors ${
                  following ? 'bg-white/20 text-white border border-white/40' : 'bg-white text-primary'
                }`}
              >
                {following ? 'ติดตามแล้ว' : '+ ติดตามร้าน'}
              </button>
              <button onClick={() => setChatOpen(true)} className="py-2.5 rounded-xl font-medium bg-white/20 text-white border border-white/40 flex items-center justify-center gap-1.5">
                <MessageCircle className="w-4 h-4" /> แชทกับร้าน
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-4 gap-2 px-4 py-4">
          {[
            [String(stats.products), 'สูตร'],
            [compact(stats.sold), 'ขายแล้ว'],
            [stats.reviews ? stats.rating.toFixed(1) : '-', 'คะแนน'],
            [String(stats.followers), 'ผู้ติดตาม'],
          ].map(([value, label]) => (
            <div key={label} className="premium-card p-2.5 text-center">
              <p className="font-bold text-foreground flex items-center justify-center gap-0.5">
                {label === 'คะแนน' && stats.reviews > 0 && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />}
                {value}
              </p>
              <p className="text-[11px] text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>

        <section className="px-3 pb-8">
          <h3 className="px-1 mb-2 font-semibold text-foreground">สูตรทั้งหมดในร้าน ({listings.length})</h3>
          {listings.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-8">ร้านนี้ยังไม่มีสูตรที่เปิดขาย</p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {listings.map((l) => (
                <ListingCard
                  key={l.id}
                  listing={l}
                  stats={statsOf(l)}
                  favourite={isFavourite(l.id)}
                  buyState={buyState(l)}
                  onOpen={() => onOpenListing(l)}
                  onFavourite={() => onFavourite(l.id)}
                  onAdd={() => onAdd(l)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
      {chatOpen && user && (
        <ChatSheet
          threadId={threadIdOf(shop.id, user.id)}
          as="buyer"
          myName={user.name}
          title={shop.name}
          subtitle={shop.province}
          logo={shop.logo}
          onClose={() => setChatOpen(false)}
        />
      )}
    </div>
  );
};

export default ShopSheet;
