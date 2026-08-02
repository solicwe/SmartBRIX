import { useState } from 'react';
import { X, Check, Sparkles, Crown, Zap } from 'lucide-react';
import { toast } from 'sonner';
import PaymentSheet from '@/components/PaymentSheet';
import { useAuth } from '@/hooks/useAuth';
import { PLANS, cancelSubscription, subscribe } from '@/lib/backend/billing';
import type { CardInput } from '@/lib/backend/schemas';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan: 'free' | 'pro';
}

const PRO_PRICE = PLANS.find((p) => p.id === 'pro')?.price ?? 299;

const plans = [
  {
    id: 'free',
    name: 'ฟรี',
    description: 'สำหรับทดลองใช้งาน',
    icon: Zap,
    color: 'muted-foreground',
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'เต็มรูปแบบ ไม่จำกัด',
    icon: Crown,
    color: 'primary',
    popular: true,
  },
];

const SubscriptionModal = ({ isOpen, onClose, currentPlan }: SubscriptionModalProps) => {
  const { user, refresh } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<string>(currentPlan);
  const [showPayment, setShowPayment] = useState(false);

  if (!isOpen) return null;

  const handleSubscribe = () => {
    if (!user) return;

    if (selectedPlan === 'free') {
      cancelSubscription(user.id);
      refresh();
      toast.success('ย้ายกลับไปแพ็กเกจฟรีแล้ว', {
        description: 'ใช้ได้ถึงรอบบิลปัจจุบัน',
      });
      onClose();
      return;
    }

    setShowPayment(true);
  };

  const handlePay = async (card: CardInput) => {
    if (!user) return;
    const next = await subscribe(user.id, 'pro', card);
    refresh();
    toast.success('สมัคร Pro สำเร็จ', {
      description: `ต่ออายุอัตโนมัติ ${new Date(next.renewsAt!).toLocaleDateString('th-TH')}`,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up max-h-[70vh] overflow-hidden flex flex-col">
        {/* Handle */}
        <div className="sticky top-0 bg-card pt-3 pb-2 z-10 px-5">
          <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-3" />
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                เลือกแพ็กเกจ
              </h2>
              <p className="text-sm text-muted-foreground">อัปเกรดเพื่อปลดล็อกทุกฟีเจอร์</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-3">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const isSelected = selectedPlan === plan.id;
            const isCurrent = currentPlan === plan.id;

            return (
              <button
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id)}
                className={`w-full p-4 rounded-2xl border-2 transition-all text-left relative ${
                  isSelected
                    ? 'border-primary bg-primary/5'
                    : 'border-border bg-card hover:border-primary/50'
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-2 right-4 px-2 py-0.5 bg-primary text-primary-foreground text-xs font-bold rounded-full">
                    แนะนำ
                  </span>
                )}

                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${isSelected ? 'bg-primary/20' : 'bg-muted'}`}>
                    <Icon className={`w-6 h-6 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-foreground text-lg">{plan.name}</h3>
                      {isCurrent && (
                        <span className="px-2 py-0.5 bg-accent/20 text-accent text-xs font-medium rounded-full">
                          ปัจจุบัน
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{plan.description}</p>
                  </div>

                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    isSelected ? 'border-primary bg-primary' : 'border-muted-foreground'
                  }`}>
                    {isSelected && <Check className="w-4 h-4 text-white" />}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Subscribe Button */}
        <div className="sticky bottom-0 bg-card p-5 border-t border-border">
          <button
            onClick={handleSubscribe}
            disabled={currentPlan === selectedPlan}
            className={`w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
              currentPlan === selectedPlan
                ? 'bg-muted text-muted-foreground cursor-not-allowed'
                : 'btn-gradient'
            }`}
          >
            {currentPlan === selectedPlan ? (
              'คุณใช้แพ็กเกจนี้อยู่แล้ว'
            ) : selectedPlan === 'pro' ? (
              <>
                <Crown className="w-5 h-5" />
                สมัคร Pro ฿{PRO_PRICE}/เดือน
              </>
            ) : (
              'ดาวน์เกรดเป็นฟรี'
            )}
          </button>
          <p className="text-xs text-muted-foreground text-center mt-2">
            ยกเลิกได้ทุกเมื่อ
          </p>
        </div>
      </div>

      <PaymentSheet
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
        amount={PRO_PRICE}
        title="สมัคร Pro"
        description="เรียกเก็บทุกเดือน ยกเลิกได้ทุกเมื่อ"
        onPay={handlePay}
      />
    </div>
  );
};

export default SubscriptionModal;