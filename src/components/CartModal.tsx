import { useState } from 'react';
import { X, Trash2, ShoppingCart, CreditCard, Sparkles, Tag } from 'lucide-react';
import { toast } from 'sonner';
import PaymentSheet from '@/components/PaymentSheet';
import { useCart } from '@/hooks/useCart';
import { couponDiscount, COUPONS, type CartItem } from '@/lib/backend/shop';
import type { CardInput } from '@/lib/backend/schemas';
import CropMark from '@/components/CropMark';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onRemoveItem: (id: string) => void;
}

const CartModal = ({ isOpen, onClose, items, onRemoveItem }: CartModalProps) => {
  const { checkout } = useCart();
  const [showPayment, setShowPayment] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [coupon, setCoupon] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  // Re-checked on every render: removing an item can drop the cart below a coupon's minimum.
  let discount = 0;
  let couponError = '';
  if (coupon) {
    try {
      discount = couponDiscount(coupon, subtotal).discount;
    } catch (e) {
      couponError = (e as Error).message;
    }
  }
  const total = subtotal - discount;

  const applyCode = () => {
    try {
      const { coupon: c, discount: d } = couponDiscount(codeInput, subtotal);
      setCoupon(c.code);
      toast.success(`ใช้โค้ด ${c.code} แล้ว`, { description: `ลด ฿${d}` });
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const handlePay = async (card: CardInput) => {
    const order = await checkout(card, coupon && !couponError ? coupon : undefined);
    setCoupon(null);
    setCodeInput('');
    toast.success('ชำระเงินสำเร็จ', {
      description: `${order.items.length} สูตรถูกเพิ่มในคลังของคุณแล้ว`,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up max-h-[80vh] overflow-hidden flex flex-col">
        {/* Handle */}
        <div className="sticky top-0 bg-card pt-3 pb-2 z-10 px-5">
          <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-3" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold text-foreground">ตะกร้าสินค้า</h2>
              <span className="px-2 py-0.5 bg-primary/10 text-primary text-sm font-medium rounded-full">
                {items.length}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-3">
          {items.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-lg font-medium text-foreground mb-2">ตะกร้าว่าง</p>
              <p className="text-sm text-muted-foreground">เลือกสูตรจากร้านค้าเพื่อเพิ่มในตะกร้า</p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="premium-card p-4 flex items-center gap-4"
                >
                  {/* Item Image */}
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center flex-shrink-0">
                    <CropMark crop={item.crop} size="md" />
                  </div>

                  {/* Item Details */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-foreground text-sm line-clamp-1">{item.name}</h3>
                    <p className="text-lg font-bold text-primary">฿{item.price}</p>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => onRemoveItem(item.id)}
                    aria-label={`ลบ ${item.name} ออกจากตะกร้า`}
                    className="p-2 rounded-lg text-alert hover:bg-alert/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Checkout Section */}
        {items.length > 0 && (
          <div className="sticky bottom-0 bg-card p-5 border-t border-border space-y-4">
            {/* Coupon */}
            <div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && applyCode()}
                    placeholder="โค้ดส่วนลด"
                    aria-label="โค้ดส่วนลด"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-muted text-sm uppercase focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <button onClick={applyCode} disabled={!codeInput.trim()} className="px-4 rounded-xl bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50">
                  ใช้โค้ด
                </button>
              </div>
              {couponError ? (
                <p className="text-xs text-alert mt-1.5">{coupon}: {couponError}</p>
              ) : (
                !coupon && <p className="text-xs text-muted-foreground mt-1.5">โค้ดทดลอง: {COUPONS.map((c) => `${c.code} (${c.label})`).join(', ')}</p>
              )}
            </div>

            {/* Summary */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">ราคาสินค้า ({items.length} รายการ)</span>
                <span className="text-foreground">฿{subtotal.toLocaleString('th-TH')}</span>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    ส่วนลด {coupon}{' '}
                    <button onClick={() => setCoupon(null)} className="underline text-xs">เอาออก</button>
                  </span>
                  <span className="text-primary">-฿{discount.toLocaleString('th-TH')}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="font-semibold text-foreground">ยอดรวมทั้งหมด</span>
                <span className="text-2xl font-bold text-primary">฿{total.toLocaleString('th-TH')}</span>
              </div>
            </div>

            {/* Pro Benefit */}
            <div className="flex items-center gap-2 p-3 rounded-xl bg-primary/5 border border-primary/20">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm text-primary">สินค้าดิจิทัล ได้รับสูตรทันทีหลังชำระ ใช้กับกระถางได้เลย</span>
            </div>

            {/* Checkout Button */}
            <button
              onClick={() => setShowPayment(true)}
              className="w-full btn-gradient py-4 flex items-center justify-center gap-2"
            >
              <CreditCard className="w-5 h-5" />
              ชำระเงิน ฿{total.toLocaleString('th-TH')}
            </button>
          </div>
        )}
      </div>

      <PaymentSheet
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
        amount={total}
        title="ชำระค่าสูตร"
        description={`${items.length} รายการในตะกร้า`}
        onPay={handlePay}
      />
    </div>
  );
};

export default CartModal;
