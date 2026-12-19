import { read, write } from './store';
import { charge } from './payments';
import { updateUser, type Plan } from './auth';
import type { CardInput } from './schemas';

export interface PlanDefinition {
  id: Plan;
  name: string;
  price: number;
  period: string;
  features: string[];
}

export const PLANS: PlanDefinition[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    period: 'ตลอดไป',
    features: ['จัดการได้ 5 กระถาง', 'ผู้ช่วยฟาร์ม 10 ครั้งต่อวัน', 'บันทึกค่า Brix', 'แจ้งเตือนพื้นฐาน'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 299,
    period: 'ต่อเดือน',
    features: [
      'จัดการกระถางได้ไม่จำกัด',
      'ผู้ช่วยฟาร์มไม่จำกัด สั่งด้วยเสียงได้',
      'รายงานประจำวันแบบเต็ม',
      'ประวัติย้อนหลังไม่จำกัด',
      'ขายสูตรในตลาดได้',
    ],
  },
];

export interface Subscription {
  plan: Plan;
  renewsAt: string | null;
  payment: { brand: string; last4: string } | null;
}

const key = (userId: string) => `subscription.${userId}`;

const FREE: Subscription = { plan: 'free', renewsAt: null, payment: null };

export const getSubscription = (userId: string) => {
  const current = read<Subscription>(key(userId), FREE);

  // A lapsed subscription quietly drops back to free rather than staying Pro
  // forever just because nobody re-checked it.
  if (current.plan === 'pro' && current.renewsAt && new Date(current.renewsAt) <= new Date()) {
    write(key(userId), FREE);
    updateUser(userId, { plan: 'free' });
    return FREE;
  }

  return current;
};

export const subscribe = async (userId: string, planId: Plan, card: CardInput) => {
  const plan = PLANS.find((p) => p.id === planId);
  if (!plan) throw new Error('ไม่พบแพ็กเกจนี้');
  if (plan.price === 0) throw new Error('แพ็กเกจฟรีไม่ต้องชำระเงิน');

  const receipt = await charge(plan.price, card);

  const renews = new Date();
  renews.setMonth(renews.getMonth() + 1);

  const next: Subscription = {
    plan: plan.id,
    renewsAt: renews.toISOString(),
    payment: { brand: receipt.brand, last4: receipt.last4 },
  };

  write(key(userId), next);
  updateUser(userId, { plan: plan.id });
  return next;
};

export const cancelSubscription = (userId: string) => {
  write(key(userId), FREE);
  updateUser(userId, { plan: 'free' });
  return FREE;
};
