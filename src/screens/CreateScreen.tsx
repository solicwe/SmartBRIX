import { useState } from 'react';
import { Edit3, Eye, MapPin, MessageCircle, Plus, Send, Sparkles, Star, Trash2, Users, Wallet } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import CreateRecipeModal from '@/components/CreateRecipeModal';
import CropMark from '@/components/CropMark';
import ChatSheet from '@/components/market/ChatSheet';
import ShopSetupForm from '@/components/market/ShopSetupForm';
import { useAuth } from '@/hooks/useAuth';
import {
  deleteListing,
  listingById,
  listingsOfShop,
  salesOf,
  saveListing,
  shopOf,
  shopStats,
  statsOf,
  threadsOfShop,
  type Listing,
  type ListingInput,
} from '@/lib/backend/market';

// What CreateRecipeModal hands back; its `emoji` field holds the crop id.
interface RecipeForm {
  name: string;
  emoji: string;
  description: string;
  price: number;
  isPublished: boolean;
  stressLevel: number;
  moistureTarget: number;
  targetBrix: number;
}

const toInput = (r: RecipeForm): ListingInput => ({
  name: r.name,
  description: r.description,
  crop: r.emoji,
  price: r.price,
  published: r.isPublished,
  stressLevel: r.stressLevel,
  moistureTarget: r.moistureTarget,
  targetBrix: r.targetBrix,
});

const toForm = (l: Listing): RecipeForm => ({
  name: l.name,
  emoji: l.crop,
  description: l.description,
  price: l.price,
  isPublished: l.published,
  stressLevel: l.stressLevel,
  moistureTarget: l.moistureTarget,
  targetBrix: l.targetBrix,
});

const dateTh = (iso: string) => new Date(iso).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// Seller centre: open a shop, list recipes for sale, and see real sales.
const CreateScreen = () => {
  const { user } = useAuth();
  const [, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);
  const [editingShop, setEditingShop] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Listing | null>(null);
  const [chat, setChat] = useState<{ threadId: string; buyerName: string } | null>(null);

  if (!user) return null;
  const shop = shopOf(user.id);

  if (!shop || editingShop) {
    return (
      <div className="flex flex-col min-h-screen pb-24">
        <header className="px-5 py-4">
          <h1 className="text-xl font-bold text-foreground">Recipe Studio</h1>
          <p className="text-sm text-muted-foreground">ร้านของคุณสำหรับขายสูตรปลูก</p>
        </header>
        <section className="px-5">
          <ShopSetupForm
            ownerId={user.id}
            shop={shop}
            onSaved={() => {
              setEditingShop(false);
              refresh();
            }}
            onCancel={shop ? () => setEditingShop(false) : undefined}
          />
        </section>
      </div>
    );
  }

  const listings = listingsOfShop(shop.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const stats = shopStats(shop.id);
  const perListing = new Map(listings.map((l) => [l.id, statsOf(l)]));
  const revenue = [...perListing.values()].reduce((s, x) => s + x.revenue, 0);
  const sold = [...perListing.values()].reduce((s, x) => s + x.sold, 0);
  const views = [...perListing.values()].reduce((s, x) => s + x.views, 0);
  const recentSales = listings
    .flatMap((l) => salesOf(l.id))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  const save = (form: RecipeForm) => {
    try {
      saveListing(user.id, toInput(form), editing?.id);
      toast.success(editing ? 'บันทึกสูตรแล้ว' : 'สร้างสูตรแล้ว', {
        description: form.isPublished ? 'สูตรขึ้นในตลาดแล้ว' : 'บันทึกเป็นแบบร่าง เปิดขายเมื่อพร้อม',
      });
      setShowModal(false);
      setEditing(null);
      refresh();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const setPublished = (l: Listing, published: boolean) => {
    saveListing(user.id, { ...toInput(toForm(l)), published }, l.id);
    toast.success(published ? 'เปิดขายแล้ว' : 'ปิดการขายแล้ว', {
      description: published ? 'สูตรขึ้นในตลาดแล้ว' : 'ผู้ที่ซื้อไปแล้วยังใช้ได้ตามเดิม',
    });
    refresh();
  };

  const remove = (l: Listing) => {
    if (!window.confirm(`ลบสูตร "${l.name}"?`)) return;
    deleteListing(user.id, l.id);
    toast.success('ลบสูตรแล้ว');
    refresh();
  };

  return (
    <div className="flex flex-col min-h-screen pb-24">
      <header className="px-5 py-4">
        <h1 className="text-xl font-bold text-foreground">Recipe Studio</h1>
        <p className="text-sm text-muted-foreground">ร้านของคุณสำหรับขายสูตรปลูก</p>
      </header>

      {/* Shop profile */}
      <section className="px-5">
        <div className="premium-card p-4 flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-3xl shrink-0">{shop.logo}</div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-foreground truncate">{shop.name}</p>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 shrink-0" /> {shop.province}
            </p>
            <p className="text-xs text-muted-foreground flex items-center gap-3 mt-0.5">
              <span className="flex items-center gap-1 whitespace-nowrap">
                <Users className="w-3.5 h-3.5" /> {stats.followers} ผู้ติดตาม
              </span>
              {stats.reviews > 0 && (
                <span className="flex items-center gap-1 whitespace-nowrap">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> {stats.rating.toFixed(1)}
                </span>
              )}
            </p>
          </div>
          <button onClick={() => setEditingShop(true)} className="px-3 py-1.5 rounded-lg border border-primary text-primary text-sm font-medium">
            แก้ไขร้าน
          </button>
        </div>
      </section>

      {/* Dashboard */}
      <section className="px-5 py-3">
        <div className="premium-card p-5 bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/10">
                <Wallet className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">รายได้จากการขาย</p>
                <p className="text-2xl font-bold text-foreground">฿{revenue.toLocaleString('th-TH')}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">ขายแล้ว</p>
              <p className="text-xl font-bold text-primary">{sold}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-2 rounded-lg bg-white/50">
              <p className="text-lg font-bold text-foreground">{listings.length}</p>
              <p className="text-xs text-muted-foreground">สูตร</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-white/50">
              <p className="text-lg font-bold text-primary">{listings.filter((l) => l.published).length}</p>
              <p className="text-xs text-muted-foreground">เปิดขาย</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-white/50">
              <p className="text-lg font-bold text-accent">{views}</p>
              <p className="text-xs text-muted-foreground">ยอดเข้าชม</p>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-2">
        <button
          onClick={() => {
            setEditing(null);
            setShowModal(true);
          }}
          className="w-full btn-gradient flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          สร้างสูตรใหม่
        </button>
      </section>

      {/* Listings */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">สูตรในร้าน</h2>
        {listings.length === 0 ? (
          <div className="premium-card p-8 text-center">
            <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="font-medium text-foreground mb-1">ยังไม่มีสูตร</p>
            <p className="text-sm text-muted-foreground">สร้างสูตรแรกแล้วเปิดขายในตลาดได้ทันที</p>
          </div>
        ) : (
          <div className="space-y-3">
            {listings.map((l) => {
              const s = perListing.get(l.id)!;
              return (
                <div key={l.id} className="premium-card p-4">
                  <div className="flex items-start gap-3">
                    <CropMark crop={l.crop} size="lg" className="flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-foreground truncate">{l.name}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ${l.published ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                          {l.published ? 'เปิดขาย' : 'แบบร่าง'}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-1 mb-2">{l.description}</p>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="font-bold text-primary">฿{l.price}</span>
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Eye className="w-3 h-3" /> {s.views}
                        </span>
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Send className="w-3 h-3" /> {s.sold} ขาย
                        </span>
                        {s.reviews > 0 && (
                          <span className="flex items-center gap-0.5 text-amber-500">
                            <Star className="w-3 h-3 fill-amber-400" /> {s.rating.toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Switch checked={l.published} onCheckedChange={(v) => setPublished(l, v)} aria-label={l.published ? 'ปิดการขาย' : 'เปิดขาย'} />
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditing(listingById(l.id) ?? l);
                            setShowModal(true);
                          }}
                          aria-label={`แก้ไข ${l.name}`}
                          className="p-2 rounded-lg hover:bg-muted"
                        >
                          <Edit3 className="w-4 h-4 text-muted-foreground" />
                        </button>
                        <button onClick={() => remove(l)} aria-label={`ลบ ${l.name}`} className="p-2 rounded-lg hover:bg-destructive/10">
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Buyer messages */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">ข้อความจากผู้ซื้อ</h2>
        <div className="premium-card p-2">
          {threadsOfShop(shop.id).length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">ยังไม่มีข้อความ ผู้ซื้อทักได้จากหน้าสูตรหรือหน้าร้าน</p>
          ) : (
            threadsOfShop(shop.id).map((t) => (
              <button
                key={t.threadId}
                onClick={() => setChat({ threadId: t.threadId, buyerName: t.buyerName })}
                className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-muted text-left"
              >
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                  <MessageCircle className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{t.buyerName}</p>
                  <p className="text-xs text-muted-foreground truncate">{t.last.text}</p>
                </div>
                {t.waiting && <span className="px-2 py-0.5 rounded-full bg-alert text-white text-[10px] font-bold">รอตอบ</span>}
              </button>
            ))
          )}
        </div>
      </section>

      {/* Recent sales */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">ยอดขายล่าสุด</h2>
        <div className="premium-card p-4">
          {recentSales.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-2">ยังไม่มียอดขาย เมื่อมีคนซื้อสูตรของคุณจะขึ้นที่นี่</p>
          ) : (
            <ul className="divide-y divide-border">
              {recentSales.map((s) => (
                <li key={`${s.orderId}-${s.listingId}`} className="py-2 flex items-center justify-between text-sm">
                  <span className="text-foreground line-clamp-1">{listingById(s.listingId)?.name ?? 'สูตรที่ลบแล้ว'}</span>
                  <span className="text-xs text-muted-foreground mx-2 shrink-0">{dateTh(s.createdAt)}</span>
                  <span className="font-semibold text-primary shrink-0">+฿{s.price}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="px-5 py-3">
        <div className="premium-card p-4 bg-accent/5 border border-accent/20">
          <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent" />
            เคล็ดลับขายดี
          </h3>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>• บอกผลที่ได้จริง เช่น Brix ขึ้นจากเท่าไหร่เป็นเท่าไหร่</li>
            <li>• ราคา 29 ถึง 149 บาทขายง่ายที่สุด</li>
            <li>• ตั้งค่า Target Brix ให้ตรงกับพืช</li>
            <li>• ขอให้ผู้ซื้อรีวิวหลังใช้ได้ผล</li>
          </ul>
        </div>
      </section>

      {chat && (
        <ChatSheet
          threadId={chat.threadId}
          as="seller"
          myName={shop.name}
          title={chat.buyerName}
          subtitle="ผู้ซื้อ"
          onClose={() => {
            setChat(null);
            refresh();
          }}
        />
      )}

      <CreateRecipeModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditing(null);
        }}
        onSave={save}
        editRecipe={editing ? toForm(editing) : null}
      />
    </div>
  );
};

export default CreateScreen;
