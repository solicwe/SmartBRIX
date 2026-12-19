// One farm per account: pots, groups, Brix readings, devices and the command
// log. Every screen reads from here, so a number shown on one screen is the
// same number on every other screen and survives a reload.
//
// Sensor values are demo values until an ESP32 reports real readings. Brix is
// always a real reading: the grower measures it with a refractometer and types
// it in.

import { read, write } from './store';
import type { Pot, PotGroup, LinkedDevice } from '@/types';
import { availableDevices } from '@/data/mockData';

export interface Recipe {
  id: string;
  name: string;
  description: string;
  targetBrix: number;
  moistureTarget: number;
  stressLevel: number;
  wateringPerDay: number;
  mistingPerDay: number;
}

export const RECIPES: Recipe[] = [
  { id: 'balanced', name: 'Balanced Mode', description: 'สมดุลระหว่างการเติบโตและความหวาน', targetBrix: 14, moistureTarget: 45, stressLevel: 40, wateringPerDay: 4, mistingPerDay: 3 },
  { id: 'sweet', name: 'เร่งหวาน (Super Sweet)', description: 'ลดน้ำให้พืชเครียดแบบควบคุม เพื่อสะสมน้ำตาล', targetBrix: 17, moistureTarget: 28, stressLevel: 75, wateringPerDay: 2, mistingPerDay: 2 },
  { id: 'growth', name: 'เร่งโต (Rapid Growth)', description: 'น้ำมาก เหมาะกับช่วงต้นกล้าและสร้างใบ', targetBrix: 11, moistureTarget: 60, stressLevel: 15, wateringPerDay: 6, mistingPerDay: 4 },
];

export const recipeById = (id: string | undefined) => RECIPES.find((r) => r.id === id) ?? RECIPES[0];

export interface FarmPot extends Pot {
  recipeId: string;
  targetBrix: number;
  temperature: number;
  humidity: number;
  light: number;
  plantedAt: string;
}

export interface BrixRecord {
  id: string;
  potId: string;
  value: number;
  at: string;
  note?: string;
}

export interface Device extends LinkedDevice {
  code: string;
  potId: string | null;
  online: boolean;
  battery: number;
  signal: number;
  readIntervalMin: number;
  batteryAlertBelow: number;
  batteryHistory: number[];
}

export interface LogEntry {
  id: string;
  at: string;
  text: string;
}

export interface Farm {
  pots: FarmPot[];
  groups: PotGroup[];
  records: BrixRecord[];
  devices: Device[];
  log: LogEntry[];
}

export const FREE_POT_LIMIT = 5;

const key = (userId: string) => `farm.${userId}`;

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n: number, now: number) => new Date(now - n * DAY).toISOString();

// Fixed demo readings: the same on every device, so a demo never shows one
// number on the phone and another on the projector.
export const seedFarm = (now = Date.now()): Farm => {
  const pots: FarmPot[] = [
    { id: 'melon-1', name: 'Melon #01', type: 'Honeydew Melon', status: 'healthy', moisture: 52, moistureHistory: [60, 58, 56, 55, 53, 52], icon: 'melon', group: 'Melon Farm', recipeId: 'balanced', targetBrix: 14, temperature: 30, humidity: 62, light: 11500, plantedAt: daysAgo(48, now) },
    { id: 'melon-a', name: 'Melon Pot A', type: 'Cantaloupe', status: 'stressed', moisture: 26, moistureHistory: [45, 40, 35, 30, 28, 26], icon: 'melon', group: 'Melon Farm', recipeId: 'sweet', targetBrix: 17, temperature: 34, humidity: 55, light: 12500, plantedAt: daysAgo(55, now) },
    { id: 'tomato-b', name: 'Tomato Pot B', type: 'Cherry Tomato', status: 'healthy', moisture: 47, moistureHistory: [50, 49, 48, 48, 47, 47], icon: 'tomato', group: 'Tomato Greenhouse', recipeId: 'balanced', targetBrix: 9, temperature: 28, humidity: 60, light: 11000, plantedAt: daysAgo(40, now) },
    { id: 'strawberry-3', name: 'Strawberry #03', type: 'Sweet Charlie', status: 'harvest', moisture: 50, moistureHistory: [48, 50, 51, 52, 51, 50], icon: 'strawberry', group: 'Berry Garden', recipeId: 'balanced', targetBrix: 11, temperature: 24, humidity: 65, light: 9500, plantedAt: daysAgo(70, now) },
    { id: 'grape-1', name: 'Grape Vine', type: 'Wine Grape', status: 'stressed', moisture: 33, moistureHistory: [45, 42, 38, 36, 35, 33], icon: 'grape', group: 'Berry Garden', recipeId: 'sweet', targetBrix: 20, temperature: 33, humidity: 48, light: 14000, plantedAt: daysAgo(90, now) },
  ];

  const series: Record<string, number[]> = {
    'melon-1': [9.1, 9.8, 10.6, 11.2, 11.9, 12.4],
    'melon-a': [10.2, 11.4, 12.3, 13.1, 13.8, 14.5],
    'tomato-b': [6.0, 6.5, 7.0, 7.4, 7.9, 8.2],
    'strawberry-3': [8.4, 9.2, 9.9, 10.5, 11.0, 11.3],
    'grape-1': [14.8, 15.9, 16.8, 17.6, 18.3, 18.9],
  };
  const records: BrixRecord[] = [];
  Object.entries(series).forEach(([potId, values]) => {
    values.forEach((value, i) => {
      records.push({ id: `seed-${potId}-${i}`, potId, value, at: daysAgo((values.length - 1 - i) * 3 + 1, now) });
    });
  });

  const devices: Device[] = [
    { ...availableDevices[0], code: 'SBX-1001', potId: 'melon-1', online: true, battery: 82, signal: 4, readIntervalMin: 15, batteryAlertBelow: 20, batteryHistory: [100, 97, 94, 90, 87, 85, 82] },
    { ...availableDevices[1], code: 'SBX-1002', potId: 'melon-a', online: true, battery: 17, signal: 3, readIntervalMin: 5, batteryAlertBelow: 20, batteryHistory: [60, 52, 44, 36, 29, 22, 17] },
    { ...availableDevices[2], code: 'SBX-1003', potId: 'melon-1', online: true, battery: 64, signal: 4, readIntervalMin: 15, batteryAlertBelow: 20, batteryHistory: [80, 77, 75, 72, 69, 66, 64] },
    { ...availableDevices[3], code: 'SBX-1004', potId: 'tomato-b', online: false, battery: 41, signal: 0, readIntervalMin: 30, batteryAlertBelow: 20, batteryHistory: [55, 53, 50, 48, 45, 43, 41] },
    { ...availableDevices[4], code: 'SBX-2001', potId: null, online: true, battery: 100, signal: 5, readIntervalMin: 60, batteryAlertBelow: 20, batteryHistory: [100, 100, 100, 100, 100, 100, 100] },
  ];

  return {
    pots,
    groups: [
      { id: 'melon-farm', name: 'Melon Farm', icon: 'melon' },
      { id: 'tomato-greenhouse', name: 'Tomato Greenhouse', icon: 'tomato' },
      { id: 'berry-garden', name: 'Berry Garden', icon: 'strawberry' },
    ],
    records,
    devices,
    log: [],
  };
};

export const loadFarm = (userId: string): Farm => {
  const saved = read<Farm | null>(key(userId), null);
  if (saved && Array.isArray(saved.pots)) return saved;
  const fresh = seedFarm();
  write(key(userId), fresh);
  return fresh;
};

export const saveFarm = (userId: string, farm: Farm) => write(key(userId), farm);

// --- Brix analysis --------------------------------------------------------

export const recordsFor = (farm: Farm, potId: string) =>
  farm.records.filter((r) => r.potId === potId).sort((a, b) => a.at.localeCompare(b.at));

export const latestBrix = (farm: Farm, potId: string): number | null => {
  const list = recordsFor(farm, potId);
  return list.length ? list[list.length - 1].value : null;
};

export type Grade = 'A+' | 'A' | 'B' | 'C';

// Grade by how close the fruit is to the sweetness the recipe aims for.
export const gradeFor = (brix: number | null, target: number): Grade | null => {
  if (brix === null || target <= 0) return null;
  const ratio = brix / target;
  if (ratio >= 1) return 'A+';
  if (ratio >= 0.9) return 'A';
  if (ratio >= 0.75) return 'B';
  return 'C';
};

// Least squares line through the readings, in Brix per day.
export const brixSlopePerDay = (records: BrixRecord[]): number | null => {
  if (records.length < 2) return null;
  const t0 = new Date(records[0].at).getTime();
  const xs = records.map((r) => (new Date(r.at).getTime() - t0) / DAY);
  const ys = records.map((r) => r.value);
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    den += (xs[i] - mx) ** 2;
  }
  return den === 0 ? null : num / den;
};

// Days until the trend reaches the target. 0 when it already has, null when
// the trend is flat or falling, or there are too few readings to tell.
export const daysToTarget = (farm: Farm, potId: string): number | null => {
  const pot = farm.pots.find((p) => p.id === potId);
  if (!pot) return null;
  const list = recordsFor(farm, potId);
  const last = list.length ? list[list.length - 1].value : null;
  if (last === null) return null;
  if (last >= pot.targetBrix) return 0;
  const slope = brixSlopePerDay(list.slice(-6));
  if (!slope || slope <= 0) return null;
  return Math.ceil((pot.targetBrix - last) / slope);
};

export interface PotSummary {
  pot: FarmPot;
  brix: number | null;
  grade: Grade | null;
  daysToTarget: number | null;
  ready: boolean;
}

export const summarize = (farm: Farm, potId: string): PotSummary | null => {
  const pot = farm.pots.find((p) => p.id === potId);
  if (!pot) return null;
  const brix = latestBrix(farm, potId);
  const days = daysToTarget(farm, potId);
  return { pot, brix, grade: gradeFor(brix, pot.targetBrix), daysToTarget: days, ready: days === 0 };
};

// --- Farm overview --------------------------------------------------------

export const statusCounts = (farm: Farm) => {
  let growing = 0;
  let stressed = 0;
  let ready = 0;
  farm.pots.forEach((p) => {
    if (summarize(farm, p.id)?.ready) ready++;
    else if (p.status === 'stressed') stressed++;
    else growing++;
  });
  return { growing, stressed, ready };
};

export interface FarmAlert {
  id: string;
  type: 'critical' | 'warning' | 'success';
  title: string;
  potName: string;
  potId: string;
  // 'nutrient' draws the warning triangle in the alert cards.
  icon: 'water' | 'nutrient' | 'harvest';
}

export const deriveAlerts = (farm: Farm): FarmAlert[] => {
  const alerts: FarmAlert[] = [];
  farm.pots.forEach((p) => {
    if (p.moisture < 30) alerts.push({ id: `dry-${p.id}`, type: 'critical', title: `ดินแห้ง ความชื้น ${p.moisture}%`, potName: p.name, potId: p.id, icon: 'water' });
    if (p.temperature >= 35) alerts.push({ id: `hot-${p.id}`, type: 'warning', title: `อุณหภูมิสูง ${p.temperature}°C`, potName: p.name, potId: p.id, icon: 'nutrient' });
    if (summarize(farm, p.id)?.ready) alerts.push({ id: `ready-${p.id}`, type: 'success', title: 'ถึงค่า Brix เป้าหมาย พร้อมเก็บเกี่ยว', potName: p.name, potId: p.id, icon: 'harvest' });
  });
  farm.devices.forEach((d) => {
    const pot = farm.pots.find((p) => p.id === d.potId);
    if (!d.online) alerts.push({ id: `off-${d.id}`, type: 'warning', title: `${d.name} ออฟไลน์`, potName: pot?.name ?? 'ยังไม่ผูกกระถาง', potId: pot?.id ?? '', icon: 'nutrient' });
    else if (d.battery < d.batteryAlertBelow) alerts.push({ id: `bat-${d.id}`, type: 'warning', title: `${d.name} แบตเตอรี่ต่ำ ${d.battery}%`, potName: pot?.name ?? 'ยังไม่ผูกกระถาง', potId: pot?.id ?? '', icon: 'nutrient' });
  });
  const order = { critical: 0, warning: 1, success: 2 };
  return alerts.sort((a, b) => order[a.type] - order[b.type]);
};

// --- Changes --------------------------------------------------------------

const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.floor(performance.now() * 1000).toString(36)}`;

export const addLog = (farm: Farm, text: string): Farm => ({
  ...farm,
  log: [{ id: newId('log'), at: new Date().toISOString(), text }, ...farm.log].slice(0, 200),
});

export const addBrixRecord = (farm: Farm, potId: string, value: number, note?: string): Farm => {
  if (!Number.isFinite(value) || value < 0 || value > 35) throw new Error('ค่า Brix ต้องอยู่ระหว่าง 0 ถึง 35');
  const pot = farm.pots.find((p) => p.id === potId);
  if (!pot) throw new Error('ไม่พบกระถางนี้');
  const record: BrixRecord = { id: newId('brix'), potId, value: Math.round(value * 10) / 10, at: new Date().toISOString(), note: note?.trim() || undefined };
  return addLog({ ...farm, records: [...farm.records, record] }, `บันทึก Brix ${record.value}° ที่ ${pot.name}`);
};

export const deleteBrixRecord = (farm: Farm, recordId: string): Farm => ({
  ...farm,
  records: farm.records.filter((r) => r.id !== recordId),
});

export const applyRecipe = (farm: Farm, potId: string, recipeId: string): Farm => {
  const recipe = RECIPES.find((r) => r.id === recipeId);
  const pot = farm.pots.find((p) => p.id === potId);
  if (!recipe || !pot) throw new Error('ไม่พบสูตรหรือกระถาง');
  const pots = farm.pots.map((p) => (p.id === potId ? { ...p, recipeId, targetBrix: recipe.targetBrix } : p));
  return addLog({ ...farm, pots }, `เปลี่ยนสูตร ${pot.name} เป็น ${recipe.name} (เป้า ${recipe.targetBrix}° Brix)`);
};

export const setTargetBrix = (farm: Farm, potId: string, target: number): Farm => {
  if (!Number.isFinite(target) || target < 3 || target > 30) throw new Error('เป้า Brix ต้องอยู่ระหว่าง 3 ถึง 30');
  const pot = farm.pots.find((p) => p.id === potId);
  if (!pot) throw new Error('ไม่พบกระถางนี้');
  const pots = farm.pots.map((p) => (p.id === potId ? { ...p, targetBrix: target } : p));
  return addLog({ ...farm, pots }, `ตั้งเป้า Brix ของ ${pot.name} เป็น ${target}°`);
};

export const addPot = (farm: Farm, plan: 'free' | 'pro', pot: Pick<Pot, 'name' | 'type' | 'icon' | 'group'>): Farm => {
  if (plan === 'free' && farm.pots.length >= FREE_POT_LIMIT) {
    throw new Error(`แพ็กเกจ Free ใช้ได้ ${FREE_POT_LIMIT} กระถาง อัปเกรดเป็น Pro เพื่อเพิ่มได้ไม่จำกัด`);
  }
  const groups = farm.groups.some((g) => g.name === pot.group)
    ? farm.groups
    : [...farm.groups, { id: newId('group'), name: pot.group, icon: pot.icon }];
  const next: FarmPot = {
    id: newId('pot'),
    ...pot,
    status: 'healthy',
    moisture: 50,
    moistureHistory: [50, 50, 50, 50, 50, 50],
    linkedDevices: [],
    recipeId: 'balanced',
    targetBrix: RECIPES[0].targetBrix,
    temperature: 29,
    humidity: 60,
    light: 10000,
    plantedAt: new Date().toISOString(),
  };
  return addLog({ ...farm, groups, pots: [...farm.pots, next] }, `เพิ่มกระถาง ${next.name}`);
};

export const DEVICE_CODE = /^SBX-\d{4}$/;

export const registerDevice = (farm: Farm, code: string, type: LinkedDevice['type'], name: string, potId: string | null): Farm => {
  const clean = code.trim().toUpperCase();
  if (!DEVICE_CODE.test(clean)) throw new Error('รหัสอุปกรณ์ต้องเป็นรูปแบบ SBX-0000');
  if (farm.devices.some((d) => d.code === clean)) throw new Error('อุปกรณ์นี้ลงทะเบียนไว้แล้ว');
  const device: Device = {
    id: newId('dev'),
    code: clean,
    name: name.trim() || `${type} ${clean}`,
    type,
    potId,
    online: true,
    battery: 100,
    signal: 4,
    readIntervalMin: 15,
    batteryAlertBelow: 20,
    batteryHistory: [100],
  };
  return addLog({ ...farm, devices: [...farm.devices, device] }, `ลงทะเบียนอุปกรณ์ ${device.name} (${clean})`);
};

export const updateDevice = (farm: Farm, deviceId: string, patch: Partial<Pick<Device, 'name' | 'potId' | 'readIntervalMin' | 'batteryAlertBelow' | 'online'>>): Farm => ({
  ...farm,
  devices: farm.devices.map((d) => (d.id === deviceId ? { ...d, ...patch } : d)),
});

export const removeDevice = (farm: Farm, deviceId: string): Farm => {
  const device = farm.devices.find((d) => d.id === deviceId);
  return addLog({ ...farm, devices: farm.devices.filter((d) => d.id !== deviceId) }, `ลบอุปกรณ์ ${device?.name ?? ''}`);
};

// Devices that report to a pot, as the pot screens list them.
export const devicesFor = (farm: Farm, potId: string) => farm.devices.filter((d) => d.potId === potId);
