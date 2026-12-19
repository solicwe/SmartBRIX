// One place that knows what a crop looks like in the interface: its emoji,
// shown on the crop's colour by CropMark.

export interface Crop {
  id: string;
  name: string;
  code: string;
  tint: string;
  description: string;
  emoji: string;
}

export const CROPS: Crop[] = [
  { id: 'melon', emoji: '🍈', name: 'เมลอน', code: 'ML', tint: '80 45% 42%', description: 'หวานฉ่ำ พรีเมียม' },
  { id: 'tomato', emoji: '🍅', name: 'มะเขือเทศ', code: 'TM', tint: '4 62% 48%', description: 'ผลแดงสด กรอบอร่อย' },
  { id: 'strawberry', emoji: '🍓', name: 'สตรอเบอร์รี่', code: 'SB', tint: '345 62% 48%', description: 'หอมหวาน รสเข้ม' },
  { id: 'grape', emoji: '🍇', name: 'องุ่น', code: 'GR', tint: '280 28% 45%', description: 'คุณภาพ Wine-Grade' },
  { id: 'watermelon', emoji: '🍉', name: 'แตงโม', code: 'WM', tint: '150 42% 36%', description: 'ผลใหญ่ เนื้อแดง' },
  { id: 'pepper', emoji: '🫑', name: 'พริกหวาน', code: 'PP', tint: '36 72% 45%', description: 'สีสด รสหวาน' },
  { id: 'lettuce', emoji: '🥬', name: 'ผักสลัด', code: 'LT', tint: '110 45% 40%', description: 'ใบกรอบ สด' },
  { id: 'cucumber', emoji: '🥒', name: 'แตงกวา', code: 'CU', tint: '100 38% 38%', description: 'กรอบ สดชื่น' },
];

const FALLBACK: Crop = {
  id: 'other',
  emoji: '🌱',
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
