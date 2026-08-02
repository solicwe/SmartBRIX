import { useState } from 'react';
import { X, Trash2, Plus, Minus, ShoppingCart, CreditCard, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import PaymentSheet from '@/components/PaymentSheet';
import { useCart } from '@/hooks/useCart';
import type { CartItem } from '@/lib/backend/shop';
import type { CardInput } from '@/lib/backend/schemas';
import CropMark from '@/components/CropMark';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemoveItem: (id: string) => void;
}

const CartModal = ({ isOpen, onClose, items, onUpdateQuantity, onRemoveItem }: CartModalProps) => {
  const { checkout } = useCart();
  const [showPayment, setShowPayment] = useState(false);

  if (!isOpen) return null;

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handlePay = async (card: CardInput) => {
    const order = await checkout(card);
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

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onUpdateQuantity(item.id, Math.max(0, item.quantity - 1))}
                      className="p-1.5 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
                    >
                      <Minus className="w-4 h-4 text-muted-foreground" />
                    </button>
                    <span className="w-8 text-center font-medium text-foreground">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                      className="p-1.5 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
                    >
                      <Plus className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => onRemoveItem(item.id)}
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
            {/* Summary */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">รวม ({items.reduce((sum, i) => sum + i.quantity, 0)} รายการ)</span>
                <span className="text-foreground">฿{total}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-foreground">ยอดรวมทั้งหมด</span>
                <span className="text-2xl font-bold text-primary">฿{total}</span>
              </div>
            </div>

            {/* Pro Benefit */}
            <div className="flex items-center gap-2 p-3 rounded-xl bg-primary/5 border border-primary/20">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm text-primary">Pro Member: ได้รับสูตรทันทีหลังชำระ</span>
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
