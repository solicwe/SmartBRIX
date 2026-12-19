import { ChevronLeft, Receipt } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import CropMark from '@/components/CropMark';

interface OrdersScreenProps {
  onBack: () => void;
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const OrdersScreen = ({ onBack }: OrdersScreenProps) => {
  const { orders } = useCart();

  const spent = orders.reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="flex flex-col pb-24">
      <header className="flex items-center gap-3 px-5 py-4">
        <button
          onClick={onBack}
          className="p-2 rounded-xl bg-card shadow-soft-md hover:shadow-soft-lg transition-shadow"
        >
          <ChevronLeft className="w-5 h-5 text-foreground" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-foreground">ประวัติการสั่งซื้อ</h1>
          <p className="text-sm text-muted-foreground">
            {orders.length} คำสั่งซื้อ • รวม ฿{spent.toLocaleString('th-TH')}
          </p>
        </div>
      </header>

      {orders.length === 0 ? (
        <div className="text-center py-16 px-5">
          <p className="text-lg font-medium text-foreground mb-1">ยังไม่มีคำสั่งซื้อ</p>
          <p className="text-sm text-muted-foreground">สูตรที่ซื้อจากตลาดจะมาแสดงที่นี่</p>
        </div>
      ) : (
        <section className="px-5 space-y-3">
          {orders.map((order) => (
            <article key={order.id} className="premium-card p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Receipt className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{formatDate(order.createdAt)}</p>
                    <p className="text-xs text-muted-foreground font-mono">{order.id}</p>
                  </div>
                </div>
                <span className="text-lg font-bold text-primary">
                  ฿{order.total.toLocaleString('th-TH')}
                </span>
              </div>

              <ul className="space-y-1.5 mb-3">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-2 text-sm">
                    <CropMark crop={item.crop} size="xs" />
                    <span className="flex-1 text-foreground line-clamp-1">{item.name}</span>
                    <span className="text-muted-foreground">x{item.quantity}</span>
                    <span className="text-foreground">฿{item.price * item.quantity}</span>
                  </li>
                ))}
              </ul>
              {!!order.discount && (
                <p className="text-xs text-primary mb-2">
                  ส่วนลด {order.coupon} -฿{order.discount.toLocaleString('th-TH')}
                </p>
              )}

              <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  จ่ายด้วย {order.payment.brand} ลงท้าย {order.payment.last4}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                  ชำระแล้ว
                </span>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
};

export default OrdersScreen;
