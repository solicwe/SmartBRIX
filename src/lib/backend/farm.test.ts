import { describe, expect, it, beforeEach } from 'vitest';
import {
  seedFarm, loadFarm, saveFarm, addBrixRecord, deleteBrixRecord, applyRecipe, setTargetBrix,
  addPot, registerDevice, updateDevice, removeDevice, summarize, gradeFor, daysToTarget,
  statusCounts, deriveAlerts, devicesFor, FREE_POT_LIMIT,
} from './farm';
import { interpret, findPots, consume, remaining, FREE_DAILY_QUOTA } from '../assistant';
import { parseScan } from '@/components/QRScannerModal';
import { clearAll } from './store';

beforeEach(() => clearAll());

describe('farm storage', () => {
  it('seeds a farm once and keeps changes across reloads', () => {
    const first = loadFarm('u1');
    expect(first.pots).toHaveLength(5);
    const changed = addBrixRecord(first, 'melon-1', 13.1);
    saveFarm('u1', changed);
    expect(loadFarm('u1').records).toHaveLength(first.records.length + 1);
  });

  it('keeps each account separate', () => {
    saveFarm('u1', addBrixRecord(loadFarm('u1'), 'melon-1', 13.1));
    expect(loadFarm('u2').records).toHaveLength(seedFarm().records.length);
  });
});

describe('Brix analysis', () => {
  it('grades against the pot target', () => {
    expect(gradeFor(17, 17)).toBe('A+');
    expect(gradeFor(15.5, 17)).toBe('A');
    expect(gradeFor(13, 17)).toBe('B');
    expect(gradeFor(10, 17)).toBe('C');
    expect(gradeFor(null, 17)).toBeNull();
  });

  it('predicts days to target from the reading trend', () => {
    const farm = seedFarm(Date.UTC(2026, 0, 31));
    // melon-1 rises about 0.22 Brix a day from 12.4 toward 14.
    const days = daysToTarget(farm, 'melon-1');
    expect(days).toBeGreaterThan(5);
    expect(days).toBeLessThan(10);
  });

  it('marks a pot ready once a reading reaches its target', () => {
    const farm = addBrixRecord(seedFarm(), 'melon-1', 14.2);
    const s = summarize(farm, 'melon-1')!;
    expect(s.ready).toBe(true);
    expect(s.grade).toBe('A+');
    expect(statusCounts(farm).ready).toBeGreaterThanOrEqual(1);
    expect(deriveAlerts(farm).some((a) => a.id === 'ready-melon-1')).toBe(true);
  });

  it('rejects impossible readings and unknown pots', () => {
    expect(() => addBrixRecord(seedFarm(), 'melon-1', 50)).toThrow();
    expect(() => addBrixRecord(seedFarm(), 'nope', 10)).toThrow();
  });

  it('deletes a reading', () => {
    const farm = addBrixRecord(seedFarm(), 'melon-1', 13);
    const id = farm.records[farm.records.length - 1].id;
    expect(deleteBrixRecord(farm, id).records).toHaveLength(seedFarm().records.length);
  });

  it('summarize returns null for a pot that does not exist', () => {
    expect(summarize(seedFarm(), 'melon-99')).toBeNull();
  });
});

describe('recipes and targets', () => {
  it('applying a recipe sets the pot target and logs it', () => {
    const farm = applyRecipe(seedFarm(), 'melon-1', 'sweet');
    const pot = farm.pots.find((p) => p.id === 'melon-1')!;
    expect(pot.recipeId).toBe('sweet');
    expect(pot.targetBrix).toBe(17);
    expect(farm.log[0].text).toContain('Melon #01');
  });

  it('validates a manual target', () => {
    expect(setTargetBrix(seedFarm(), 'melon-1', 16).pots[0].targetBrix).toBe(16);
    expect(() => setTargetBrix(seedFarm(), 'melon-1', 99)).toThrow();
  });
});

describe('plan limits', () => {
  it('stops a Free farm at the pot limit but not a Pro farm', () => {
    const farm = seedFarm();
    expect(farm.pots).toHaveLength(FREE_POT_LIMIT);
    const pot = { name: 'Pepper #1', type: 'Bell Pepper', icon: 'pepper', group: 'New Zone' };
    expect(() => addPot(farm, 'free', pot)).toThrow(/Free/);
    const pro = addPot(farm, 'pro', pot);
    expect(pro.pots).toHaveLength(FREE_POT_LIMIT + 1);
    expect(pro.groups.some((g) => g.name === 'New Zone')).toBe(true);
  });

  it('limits Free assistant use per day', () => {
    for (let i = 0; i < FREE_DAILY_QUOTA; i++) expect(consume('u1', 'free')).toBe(true);
    expect(consume('u1', 'free')).toBe(false);
    expect(remaining('u1', 'free')).toBe(0);
    expect(consume('u1', 'pro')).toBe(true);
  });
});

describe('devices', () => {
  it('registers, links, configures and removes a device', () => {
    let farm = registerDevice(seedFarm(), 'sbx-7777', 'Fan', '', 'grape-1');
    const dev = farm.devices.find((d) => d.code === 'SBX-7777')!;
    expect(devicesFor(farm, 'grape-1').map((d) => d.code)).toContain('SBX-7777');
    farm = updateDevice(farm, dev.id, { readIntervalMin: 5, batteryAlertBelow: 30 });
    expect(farm.devices.find((d) => d.id === dev.id)!.readIntervalMin).toBe(5);
    farm = removeDevice(farm, dev.id);
    expect(farm.devices.some((d) => d.id === dev.id)).toBe(false);
  });

  it('refuses bad or duplicate codes', () => {
    expect(() => registerDevice(seedFarm(), 'ABC', 'Fan', '', null)).toThrow();
    expect(() => registerDevice(seedFarm(), 'SBX-1001', 'Fan', '', null)).toThrow(/แล้ว/);
  });

  it('raises alerts for low battery and offline devices', () => {
    const ids = deriveAlerts(seedFarm()).map((a) => a.id);
    expect(ids.some((id) => id.startsWith('bat-'))).toBe(true);
    expect(ids.some((id) => id.startsWith('off-'))).toBe(true);
  });
});

describe('assistant', () => {
  const farm = seedFarm();

  it('finds pots by name, crop and tag', () => {
    expect(findPots(farm, 'melon pot a').map((p) => p.id)).toEqual(['melon-a']);
    expect(findPots(farm, 'เมลอน a').map((p) => p.id)).toEqual(['melon-a']);
    expect(findPots(farm, 'เมลอน').map((p) => p.id).sort()).toEqual(['melon-1', 'melon-a']);
  });

  it('turns "sweeter" into the sweet recipe', () => {
    const r = interpret(farm, 'อยากให้เมลอนหวานขึ้นก่อนเก็บเกี่ยว');
    expect(r.understood).toBe(true);
    expect(r.actions).toEqual([
      { kind: 'recipe', potId: 'melon-1', recipeId: 'sweet' },
      { kind: 'recipe', potId: 'melon-a', recipeId: 'sweet' },
    ]);
    expect(r.reply).toContain('17');
  });

  it('turns a device command into a device action', () => {
    const r = interpret(farm, 'รดน้ำมะเขือเทศ');
    expect(r.actions).toEqual([{ kind: 'device', potId: 'tomato-b', command: 'water_all' }]);
  });

  it('uses the current pot when the sentence names none', () => {
    const r = interpret(farm, 'เปิดพัดลม', 'grape-1');
    expect(r.actions).toEqual([{ kind: 'device', potId: 'grape-1', command: 'fan' }]);
  });

  it('sets an explicit target', () => {
    const r = interpret(farm, 'ตั้งเป้า brix มะเขือเทศ 10');
    expect(r.actions).toEqual([{ kind: 'target', potId: 'tomato-b', value: 10 }]);
  });

  it('answers Brix questions with grade and forecast', () => {
    const r = interpret(farm, 'brix สตรอเบอร์รี่เท่าไหร่');
    expect(r.actions).toHaveLength(0);
    expect(r.reply).toContain('Strawberry #03');
    expect(r.reply).toContain('เกรด');
  });

  it('summarises the farm and the devices', () => {
    expect(interpret(farm, 'สรุปฟาร์มวันนี้').reply).toContain('5 กระถาง');
    expect(interpret(farm, 'อุปกรณ์ไหนแบตใกล้หมด').reply).toContain('Moisture Sensor B');
  });

  it('asks for a pot when a command names none', () => {
    const r = interpret(farm, 'รดน้ำ');
    expect(r.understood).toBe(false);
    expect(r.actions).toHaveLength(0);
  });

  it('explains what it can do for unknown input', () => {
    expect(interpret(farm, 'สวัสดี').understood).toBe(false);
  });
});

describe('QR codes', () => {
  it('reads pot and device stickers', () => {
    expect(parseScan('smartbrix:pot:melon-a', 'pot', ['melon-a'])).toBe('melon-a');
    expect(parseScan('melon-a', 'pot', ['melon-a'])).toBe('melon-a');
    expect(parseScan('smartbrix:pot:other', 'pot', ['melon-a'])).toBeNull();
    expect(parseScan('smartbrix:device:sbx-1234', 'device', [])).toBe('SBX-1234');
    expect(parseScan('hello', 'device', [])).toBeNull();
  });
});
