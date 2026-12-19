// The farm assistant: turns a Thai sentence ("อยากให้เมลอนหวานขึ้น",
// "รดน้ำเมลอน A") into a reply and a list of actions on the farm.
//
// It runs on the phone with no network, so it works at a show booth with bad
// Wi-Fi. It understands a fixed set of intents; anything else gets a list of
// what it can do. A language model can replace `interpret` later without the
// screens changing, because they only see `AssistantResult`.

import {
  RECIPES,
  recipeById,
  summarize,
  statusCounts,
  deriveAlerts,
  type Farm,
  type FarmPot,
} from '@/lib/backend/farm';
import { cropById } from '@/lib/crops';
import { read, write } from '@/lib/backend/store';

export type DeviceAction = 'water_all' | 'misting' | 'fan';

export type AssistantAction =
  | { kind: 'device'; potId: string; command: DeviceAction }
  | { kind: 'recipe'; potId: string; recipeId: string }
  | { kind: 'target'; potId: string; value: number };

export interface AssistantResult {
  reply: string;
  actions: AssistantAction[];
  understood: boolean;
}

const has = (text: string, words: string[]) => words.some((w) => text.includes(w));

// Find the pots a sentence is about: by pot name first ("melon pot a",
// "เมลอน a", "#01"), then by crop ("เมลอน" means every melon pot).
export const findPots = (farm: Farm, raw: string): FarmPot[] => {
  const text = raw.toLowerCase();

  const byName = farm.pots.filter((p) => text.includes(p.name.toLowerCase()));
  if (byName.length) return byName;

  const crops = farm.pots.filter((p) => {
    const crop = cropById(p.icon);
    return text.includes(crop.name) || text.includes(crop.id) || text.includes(p.type.toLowerCase());
  });
  if (!crops.length) return [];

  // "เมลอน a", "เมลอน #01", "มะเขือเทศ b": narrow by the pot's short tag.
  const tagged = crops.filter((p) => {
    const tag = p.name.toLowerCase().split(' ').pop() ?? '';
    return tag.length <= 3 && new RegExp(`(^|\\s)${tag.replace('#', '#?')}(\\s|$)`).test(text);
  });
  return tagged.length ? tagged : crops;
};

const potLine = (farm: Farm, pot: FarmPot) => {
  const s = summarize(farm, pot.id)!;
  const brix = s.brix === null ? 'ยังไม่มีค่า Brix' : `Brix ${s.brix}° จากเป้า ${pot.targetBrix}° (เกรด ${s.grade})`;
  const eta = s.ready ? 'พร้อมเก็บเกี่ยว' : s.daysToTarget === null ? 'ยังคาดการณ์วันเก็บไม่ได้' : `อีกประมาณ ${s.daysToTarget} วันถึงเป้า`;
  return `${pot.name}: ${brix}, ความชื้นดิน ${pot.moisture}%, ${eta}`;
};

const HELP = [
  'ลองพิมพ์หรือพูดแบบนี้',
  '- "อยากให้เมลอนหวานขึ้นก่อนเก็บเกี่ยว"',
  '- "รดน้ำเมลอน A" หรือ "เปิดพัดลมองุ่น"',
  '- "Brix สตรอเบอร์รี่เท่าไหร่"',
  '- "ตั้งเป้า brix มะเขือเทศ 10"',
  '- "สรุปฟาร์มวันนี้" หรือ "อุปกรณ์ไหนแบตใกล้หมด"',
].join('\n');

export const interpret = (farm: Farm, raw: string, scopePotId?: string): AssistantResult => {
  const text = raw.trim().toLowerCase();
  if (!text) return { reply: HELP, actions: [], understood: false };

  let pots = findPots(farm, text);
  if (!pots.length && scopePotId) {
    const scoped = farm.pots.find((p) => p.id === scopePotId);
    if (scoped) pots = [scoped];
  }
  const needPot = (): AssistantResult => ({
    reply: `ระบุกระถางด้วย เช่น ${farm.pots.slice(0, 2).map((p) => `"${p.name}"`).join(' หรือ ')}`,
    actions: [],
    understood: false,
  });

  // Set an explicit Brix target: "ตั้งเป้า brix เมลอน a 16"
  const targetMatch = text.match(/(?:เป้า|target)[^\d]*(\d+(?:\.\d+)?)/);
  if (targetMatch && has(text, ['ตั้ง', 'set', 'เปลี่ยน', 'ปรับ'])) {
    if (!pots.length) return needPot();
    const value = parseFloat(targetMatch[1]);
    if (value < 3 || value > 30) return { reply: 'เป้า Brix ต้องอยู่ระหว่าง 3 ถึง 30', actions: [], understood: true };
    return {
      reply: `ตั้งเป้า Brix ของ ${pots.map((p) => p.name).join(', ')} เป็น ${value}° แล้ว`,
      actions: pots.map((p) => ({ kind: 'target', potId: p.id, value })),
      understood: true,
    };
  }

  // Sweeter / grow faster / back to normal: pick a recipe and explain the card.
  const wantsSweet = has(text, ['หวาน', 'sweet', 'brix สูง']) && has(text, ['ขึ้น', 'เพิ่ม', 'เร่ง', 'อยาก', 'มากขึ้น', 'กว่า']);
  const wantsGrowth = has(text, ['เร่งโต', 'โตเร็ว', 'เร่งใบ', 'ผลดก', 'growth']);
  const wantsBalance = has(text, ['สมดุล', 'ปกติ', 'balanced']);
  if (wantsSweet || wantsGrowth || wantsBalance) {
    if (!pots.length) return needPot();
    const recipe = recipeById(wantsSweet ? 'sweet' : wantsGrowth ? 'growth' : 'balanced');
    const card = [
      `ใช้สูตร "${recipe.name}" กับ ${pots.map((p) => p.name).join(', ')}`,
      `- เป้าความหวาน ${recipe.targetBrix}° Brix`,
      `- ความชื้นดินเป้าหมาย ${recipe.moistureTarget}% (ระดับ Stress ${recipe.stressLevel}%)`,
      `- รดน้ำ ${recipe.wateringPerDay} รอบ/วัน พ่นหมอก ${recipe.mistingPerDay} รอบ/วัน`,
      recipe.id === 'sweet' ? 'ลดน้ำเพื่อให้พืชเครียดแบบควบคุม ช่วยสะสมน้ำตาลในผล ควรวัด Brix ทุก 2-3 วัน' : recipe.description,
    ].join('\n');
    return { reply: card, actions: pots.map((p) => ({ kind: 'recipe', potId: p.id, recipeId: recipe.id })), understood: true };
  }

  // Device commands.
  const command: DeviceAction | null = has(text, ['รดน้ำ', 'ให้น้ำ', 'water'])
    ? 'water_all'
    : has(text, ['พ่นหมอก', 'หมอก', 'mist'])
      ? 'misting'
      : has(text, ['พัดลม', 'fan', 'ระบายอากาศ'])
        ? 'fan'
        : null;
  if (command) {
    if (!pots.length) return needPot();
    const label = command === 'water_all' ? 'รดน้ำ' : command === 'misting' ? 'พ่นหมอก' : 'เปิดพัดลม';
    return {
      reply: `ส่งคำสั่ง${label}ไปที่ ${pots.map((p) => p.name).join(', ')}`,
      actions: pots.map((p) => ({ kind: 'device', potId: p.id, command })),
      understood: true,
    };
  }

  // Devices and batteries.
  if (has(text, ['แบต', 'battery', 'อุปกรณ์', 'เซนเซอร์', 'ออฟไลน์', 'offline'])) {
    const lines = farm.devices.map((d) => `- ${d.name} (${d.code}): ${d.online ? 'ออนไลน์' : 'ออฟไลน์'}, แบต ${d.battery}%`);
    const low = farm.devices.filter((d) => d.online && d.battery < d.batteryAlertBelow);
    const head = low.length ? `แบตใกล้หมด ${low.length} ตัว: ${low.map((d) => d.name).join(', ')}` : 'ไม่มีอุปกรณ์แบตใกล้หมด';
    return { reply: [head, ...lines].join('\n'), actions: [], understood: true };
  }

  // Brix and status of named pots.
  if (pots.length && has(text, ['brix', 'บริกซ์', 'หวาน', 'เท่าไร', 'เท่าไหร่', 'สถานะ', 'เป็นไง', 'เป็นยังไง', 'เกรด', 'เก็บเกี่ยว', 'พร้อม'])) {
    return { reply: pots.map((p) => potLine(farm, p)).join('\n'), actions: [], understood: true };
  }

  // Whole farm summary.
  if (has(text, ['สรุป', 'ภาพรวม', 'ฟาร์ม', 'วันนี้', 'แจ้งเตือน', 'ปัญหา', 'summary'])) {
    const c = statusCounts(farm);
    const alerts = deriveAlerts(farm);
    return {
      reply: [
        `ฟาร์มมี ${farm.pots.length} กระถาง: กำลังโต ${c.growing}, ช่วง Stress ${c.stressed}, พร้อมเก็บเกี่ยว ${c.ready}`,
        alerts.length ? `เรื่องที่ต้องดู ${alerts.length} รายการ:` : 'ไม่มีเรื่องเร่งด่วน',
        ...alerts.slice(0, 5).map((a) => `- ${a.potName}: ${a.title}`),
      ].join('\n'),
      actions: [],
      understood: true,
    };
  }

  if (pots.length) return { reply: pots.map((p) => potLine(farm, p)).join('\n'), actions: [], understood: true };
  return { reply: `ยังไม่เข้าใจคำสั่งนี้\n${HELP}`, actions: [], understood: false };
};

export const recipeName = (id: string) => RECIPES.find((r) => r.id === id)?.name ?? id;

// --- Daily quota ------------------------------------------------------------

export const FREE_DAILY_QUOTA = 10;

const today = () => new Date().toISOString().slice(0, 10);
const quotaKey = (userId: string) => `assistant.used.${userId}.${today()}`;

export const usedToday = (userId: string) => read<number>(quotaKey(userId), 0);

export const remaining = (userId: string, plan: 'free' | 'pro') =>
  plan === 'pro' ? Infinity : Math.max(0, FREE_DAILY_QUOTA - usedToday(userId));

export const consume = (userId: string, plan: 'free' | 'pro') => {
  if (plan === 'pro') return true;
  const used = usedToday(userId);
  if (used >= FREE_DAILY_QUOTA) return false;
  write(quotaKey(userId), used + 1);
  return true;
};
