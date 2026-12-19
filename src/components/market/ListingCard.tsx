import { Check, Heart, ShoppingCart, Star, Store, Zap } from 'lucide-react';
import CropMark from '@/components/CropMark';
import type { Listing, ListingStats, Shop } from '@/lib/backend/market';

export type BuyState = 'buy' | 'in-cart' | 'owned' | 'mine';

interface ListingCardProps {
  listing: Listing;
  stats: ListingStats;
  shop?: Shop;
  favourite: boolean;
  buyState: BuyState;
  onOpen: () => void;
  onFavourite: () => void;
  onAdd: () => void;
}

const NEW_DAYS = 30;

export const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));

export const isNew = (listing: Listing) => Date.now() - new Date(listing.createdAt).getTime() < NEW_DAYS * 86_400_000;

export const discountPercent = (listing: Listing) =>
  listing.originalPrice && listing.originalPrice > listing.price
    ? Math.round((1 - listing.price / listing.originalPrice) * 100)
    : 0;

const BUY_LABEL: Record<BuyState, string> = {
  buy: 'เพิ่มลงตะกร้า',
  'in-cart': 'อยู่ในตะกร้าแล้ว',
  owned: 'ซื้อแล้ว',
  mine: 'สูตรของร้านคุณ',
};

const ListingCard = ({ listing, stats, shop, favourite, buyState, onOpen, onFavourite, onAdd }: ListingCardProps) => {
  const off = discountPercent(listing);
  return (
    // Not a <button> because the favourite and cart buttons sit inside it
    <div
      role="button"
      tabIndex={0}
      aria-label={`${listing.name} ราคา ${listing.price} บาท`}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      className="bg-card rounded-xl overflow-hidden shadow-soft-sm hover:shadow-soft-md transition-all text-left border border-border/50 cursor-pointer"
    >
      <div className="relative aspect-square bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
        <CropMark crop={listing.crop} size="lg" />
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {off > 0 && <span className="px-1.5 py-0.5 bg-alert text-white text-[10px] font-bold rounded">-{off}%</span>}
          {stats.sold >= 2000 && (
            <span className="px-1.5 py-0.5 bg-accent text-white text-[10px] font-bold rounded flex items-center gap-0.5">
              <Zap className="w-2.5 h-2.5" /> ขายดี
            </span>
          )}
          {isNew(listing) && <span className="px-1.5 py-0.5 bg-primary text-white text-[10px] font-bold rounded">ใหม่</span>}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onFavourite();
          }}
          aria-label={favourite ? 'เอาออกจากรายการถูกใจ' : 'เพิ่มในรายการถูกใจ'}
          aria-pressed={favourite}
          className="absolute top-2 right-2 p-1.5 rounded-full bg-white/80 hover:bg-white transition-colors"
        >
          <Heart className={`w-4 h-4 ${favourite ? 'fill-alert text-alert' : 'text-muted-foreground'}`} />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAdd();
          }}
          aria-label={BUY_LABEL[buyState]}
          title={BUY_LABEL[buyState]}
          className={`absolute bottom-2 right-2 p-2 rounded-full text-white transition-colors ${
            buyState === 'buy' ? 'bg-primary hover:bg-primary/90' : 'bg-muted-foreground'
          }`}
        >
          {buyState === 'buy' ? (
            <ShoppingCart className="w-4 h-4" />
          ) : buyState === 'mine' ? (
            <Store className="w-4 h-4" />
          ) : (
            <Check className="w-4 h-4" />
          )}
        </button>
      </div>
      <div className="p-2.5">
        <h3 className="font-medium text-foreground text-sm line-clamp-2 leading-tight mb-1 min-h-[2.5rem]">{listing.name}</h3>
        {shop && (
          <p className="text-[11px] text-muted-foreground mb-1 truncate">
            {shop.logo} {shop.name}
          </p>
        )}
        <div className="flex items-baseline gap-1.5 mb-1">
          <span className="text-alert font-bold text-lg">฿{listing.price}</span>
          {off > 0 && <span className="text-xs text-muted-foreground line-through">฿{listing.originalPrice}</span>}
        </div>
        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
          {stats.reviews > 0 ? (
            <span className="flex items-center gap-1">
              <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
              {stats.rating.toFixed(1)} ({stats.reviews})
            </span>
          ) : (
            <span>ยังไม่มีรีวิว</span>
          )}
          <span>ขายแล้ว {compact(stats.sold)}</span>
        </div>
      </div>
    </div>
  );
};

export default ListingCard;
