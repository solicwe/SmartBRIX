// One place that knows what a crop looks like in the interface.
//
// The app used to lean on fruit emoji for this, which rendered differently on
// every platform and read as decoration rather than data. A short code on a
// colour swatch behaves like the label on a seed tray: consistent, legible at
// 16px, and unambiguous once you have seen it twice.

export interface Crop {
  id: string;
  name: string;
  code: string;
  tint: string;
  description: string;
  // Real photo in public/crops/<id>.jpg (see CREDITS.md there).
  photo?: boolean;
}

export const CROPS: Crop[] = [
  { id: 'melon', photo: true, name: 'เมลอน', code: 'ML', tint: '80 45% 42%', description: 'หวานฉ่ำ พรีเมียม' },
  { id: 'tomato', photo: true, name: 'มะเขือเทศ', code: 'TM', tint: '4 62% 48%', description: 'ผลแดงสด กรอบอร่อย' },
  { id: 'strawberry', photo: true, name: 'สตรอเบอร์รี่', code: 'SB', tint: '345 62% 48%', description: 'หอมหวาน รสเข้ม' },
  { id: 'grape', photo: true, name: 'องุ่น', code: 'GR', tint: '280 28% 45%', description: 'คุณภาพ Wine-Grade' },
  { id: 'watermelon', photo: true, name: 'แตงโม', code: 'WM', tint: '150 42% 36%', description: 'ผลใหญ่ เนื้อแดง' },
  { id: 'pepper', photo: true, name: 'พริกหวาน', code: 'PP', tint: '36 72% 45%', description: 'สีสด รสหวาน' },
  { id: 'cucumber', name: 'แตงกวา', code: 'CU', tint: '100 38% 38%', description: 'กรอบ สดชื่น' },
];

const FALLBACK: Crop = {
  id: 'other',
  name: 'อื่นๆ',
  code: 'GN',
  tint: '150 8% 45%',
  description: 'พืชทั่วไป',
};

export const cropById = (id: string | undefined) => CROPS.find((c) => c.id === id) ?? FALLBACK;

// Existing records identify their crop by Thai or English name rather than id,
// so match on whatever we are handed and fall back to a neutral mark.
export const cropByName = (name: string | undefined) => {
  if (!name) return FALLBACK;
  const needle = name.toLowerCase();

  const byId = CROPS.find((c) => needle.includes(c.id));
  if (byId) return byId;

  const byThai = CROPS.find((c) => name.includes(c.name));
  if (byThai) return byThai;

  const aliases: Record<string, string> = {
    cantaloupe: 'melon',
    honeydew: 'melon',
    cherry: 'tomato',
    beefsteak: 'tomato',
    berry: 'strawberry',
    charlie: 'strawberry',
    wine: 'grape',
    chili: 'pepper',
    capsicum: 'pepper',
  };

  const alias = Object.keys(aliases).find((k) => needle.includes(k));
  return alias ? cropById(aliases[alias]) : FALLBACK;
};
