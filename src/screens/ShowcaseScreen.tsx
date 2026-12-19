import { ArrowLeft, BarChart3, Bell, BatteryMedium, CalendarDays, ChevronRight, CloudSun, Crown, Droplet, Droplets, FileText, FlaskConical, LayoutGrid, MessageSquare, Mic, Radio, Satellite, ScanLine, ShieldCheck, ShoppingCart, Store, TrendingUp, Wallet, type LucideIcon } from 'lucide-react';

// Where a feature lives, so the tour can open it.
export type ShowcaseTarget =
  | 'home' | 'pots' | 'pot' | 'create' | 'market' | 'me'
  | 'brix-record' | 'devices' | 'alerts' | 'analytics' | 'cost-calculator'
  | 'growth-timeline' | 'seasonal-recommend' | 'orders';

type Status = 'ready' | 'simulated' | 'hardware';

interface Feature {
  // A fruit emoji when the feature is about a fruit, otherwise an icon.
  emoji?: string;
  icon?: LucideIcon;
  name: string;
  detail: string;
  status: Status;
  note?: string;
  target?: ShowcaseTarget;
}

const STATUS: Record<Status, { label: string; className: string }> = {
  ready: { label: 'ใช้งานได้', className: 'bg-primary/10 text-primary' },
  simulated: { label: 'โหมดจำลอง', className: 'bg-harvest/15 text-harvest' },
  hardware: { label: 'รอกล่อง ESP32', className: 'bg-muted text-muted-foreground' },
};

const SECTIONS: Array<{ title: string; features: Feature[] }> = [
  {
    title: 'ดูแลสวนรายวัน',
    features: [
      { icon: BarChart3, name: 'แดชบอร์ดอัจฉริยะ', detail: 'สถานะทุกกระถาง ปกติ/Stress/พร้อมเก็บ แจ้งเตือนด่วน สรุปวันนี้', status: 'ready', target: 'home' },
      { icon: LayoutGrid, name: 'จัดโซนและกระถาง', detail: 'เพิ่ม/ลบ/เปลี่ยนชื่อ ลากเรียง จัดกลุ่มโซน ผูกอุปกรณ์หลายตัว', status: 'ready', target: 'pots' },
      { emoji: '🍈', name: 'หน้ารายละเอียดกระถาง', detail: 'Stress gauge, Timeline, ตารางดูแล, ค่า Brix และเกรด', status: 'ready', target: 'pot' },
      { icon: Bell, name: 'แจ้งเตือนเชิงรุก', detail: 'ดินแห้ง อุณหภูมิสูง พร้อมเก็บเกี่ยว อุปกรณ์ออฟไลน์/แบตต่ำ กดรดน้ำจากการแจ้งเตือนได้', status: 'ready', target: 'alerts' },
    ],
  },
  {
    title: 'ความหวานและสูตรปลูก',
    features: [
      { icon: Droplet, name: 'บันทึกค่า Brix', detail: 'กรอกค่าจาก Refractometer กราฟแนวโน้ม เกรด A+ ถึง C และคาดการณ์วันถึงเป้า', status: 'ready', target: 'brix-record' },
      { icon: FlaskConical, name: 'เปลี่ยนสูตรปลูก', detail: 'เลือกสูตรเร่งหวาน/เร่งโต/สมดุล เห็นเกรดที่คาดไว้ก่อนกดใช้', status: 'ready', target: 'pot' },
      { icon: Store, name: 'เปิดร้าน (Recipe Studio)', detail: 'ตั้งร้าน โลโก้ ชื่อ จังหวัด ลงขายสูตร เปิด/ปิดขาย ดูรายได้ ยอดขาย ยอดเข้าชม', status: 'ready', target: 'create' },
      { icon: ShoppingCart, name: 'ตลาดสูตรปลูก', detail: 'ค้นหา กรองตามพืช เรียงราคา/ขายดี หน้าร้าน ติดตามร้าน ถูกใจ ตะกร้า โค้ดส่วนลด ชำระเงิน รีวิวจากผู้ซื้อ ใช้สูตรกับกระถาง', status: 'ready', note: 'ชำระเงินแบบทดสอบ ไม่ตัดเงินจริง', target: 'market' },
    ],
  },
  {
    title: 'ผู้ช่วยและการสั่งงาน',
    features: [
      { icon: MessageSquare, name: 'ผู้ช่วยฟาร์ม (พิมพ์)', detail: 'พิมพ์ภาษาไทย เช่น "อยากให้เมลอนหวานขึ้น" ระบบแปลงเป็นสูตรและสั่งงานให้', status: 'ready', target: 'home' },
      { icon: Mic, name: 'สั่งงานด้วยเสียง', detail: 'กดไมค์แล้วพูดภาษาไทย ใช้ได้บน Chrome', status: 'ready', target: 'home' },
      { icon: Droplets, name: 'สั่งรดน้ำ พ่นหมอก พัดลม', detail: 'ส่งคำสั่งผ่านเซิร์ฟเวอร์ไปยังกล่องควบคุม', status: 'simulated', note: 'ส่งถึงเซิร์ฟเวอร์จริง ยังไม่ได้ต่อ MQTT กับ ESP32', target: 'pot' },
    ],
  },
  {
    title: 'อุปกรณ์ IoT',
    features: [
      { icon: Radio, name: 'จัดการอุปกรณ์', detail: 'ลงทะเบียนด้วยรหัส ผูกกระถาง ตั้งความถี่อ่านค่า ระดับเตือนแบต ลบ', status: 'ready', target: 'devices' },
      { icon: BatteryMedium, name: 'แบตและสัญญาณย้อนหลัง', detail: 'กราฟแบตเตอรี่ 7 วัน ระดับสัญญาณ สถานะออนไลน์', status: 'simulated', note: 'ค่าตัวอย่างจนกว่า ESP32 ส่งค่าจริง', target: 'devices' },
      { icon: ScanLine, name: 'สแกน QR', detail: 'สแกนสติกเกอร์กระถางเพื่อเปิดหน้ากระถาง หรือสติกเกอร์อุปกรณ์เพื่อลงทะเบียน', status: 'ready', note: 'ต้องอนุญาตกล้อง', target: 'home' },
      { icon: Satellite, name: 'ควบคุมแบบออฟไลน์ (Edge)', detail: 'กล่องควบคุมทำงานต่อแม้เน็ตหลุด', status: 'hardware' },
    ],
  },
  {
    title: 'วิเคราะห์และวางแผน',
    features: [
      { icon: TrendingUp, name: 'สถิติ', detail: 'Brix เฉลี่ยรายวัน ความชื้น วันที่คาดว่าถึงเป้า สถานะเซนเซอร์', status: 'ready', target: 'analytics' },
      { icon: FileText, name: 'รายงานประจำวันและประวัติ', detail: 'สรุปทั้งฟาร์ม สิ่งที่ควรทำต่อ และบันทึกทุกคำสั่ง', status: 'ready', target: 'home' },
      { icon: Wallet, name: 'คำนวณต้นทุน-กำไร', detail: 'ปรับต้นทุนต่อไร่ ผลผลิต ราคา ดู ROI แต่ละรอบปลูก', status: 'ready', target: 'cost-calculator' },
      { icon: CalendarDays, name: 'ไทม์ไลน์การปลูก', detail: 'ระยะการเติบโตตั้งแต่เพาะจนเก็บเกี่ยว', status: 'ready', target: 'growth-timeline' },
      { icon: CloudSun, name: 'แนะนำพืชตามฤดู', detail: 'ความเหมาะสมและความเสี่ยงของพืชแต่ละชนิดตามเดือน', status: 'ready', target: 'seasonal-recommend' },
    ],
  },
  {
    title: 'บัญชีและแพ็กเกจ',
    features: [
      { icon: ShieldCheck, name: 'บัญชีผู้ใช้ปลอดภัย', detail: 'รหัสผ่านเข้ารหัส PBKDF2 ล็อก 15 นาทีเมื่อผิด 5 ครั้ง ชื่อฟาร์มไม่ซ้ำ', status: 'ready', target: 'me' },
      { icon: Crown, name: 'แพ็กเกจ Free / Pro', detail: 'Free 5 กระถาง ผู้ช่วย 10 ครั้ง/วัน Pro ไม่จำกัด', status: 'ready', note: 'ชำระเงินแบบทดสอบ', target: 'me' },
    ],
  },
];

interface ShowcaseScreenProps {
  onBack: () => void;
  onOpen: (target: ShowcaseTarget) => void;
}

const ShowcaseScreen = ({ onBack, onOpen }: ShowcaseScreenProps) => {
  const all = SECTIONS.flatMap((s) => s.features);
  const count = (status: Status) => all.filter((f) => f.status === status).length;

  return (
    <div className="flex flex-col min-h-screen pb-24 bg-background">
      <header className="sticky top-0 z-20 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="flex items-center gap-3 px-4 py-4">
          <button onClick={onBack} aria-label="กลับ" className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors">
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold text-foreground">ฟีเจอร์ทั้งหมดของ SmartBrix</h1>
            <p className="text-xs text-muted-foreground">แตะแต่ละรายการเพื่อเปิดดูของจริง</p>
          </div>
        </div>
      </header>

      <section className="px-5 pt-4">
        <div className="grid grid-cols-3 gap-2 text-center">
          {(['ready', 'simulated', 'hardware'] as Status[]).map((s) => (
            <div key={s} className={`rounded-xl p-3 ${STATUS[s].className}`}>
              <p className="text-2xl font-bold">{count(s)}</p>
              <p className="text-[11px] font-medium">{STATUS[s].label}</p>
            </div>
          ))}
        </div>
      </section>

      {SECTIONS.map((section) => (
        <section key={section.title} className="px-5 pt-5">
          <h2 className="section-title mb-3">{section.title}</h2>
          <div className="space-y-2">
            {section.features.map((f) => (
              <button
                key={f.name}
                onClick={() => f.target && onOpen(f.target)}
                disabled={!f.target}
                className="w-full premium-card p-3 flex items-start gap-3 text-left disabled:opacity-80"
              >
                {f.icon ? (
                  <span className="mt-0.5 w-9 h-9 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center" aria-hidden>
                    <f.icon className="w-5 h-5" />
                  </span>
                ) : (
                  <span className="text-2xl leading-none mt-0.5 w-9 text-center shrink-0" aria-hidden>{f.emoji}</span>
                )}
                <span className="flex-1 min-w-0">
                  <span className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-foreground">{f.name}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap ${STATUS[f.status].className}`}>
                      {STATUS[f.status].label}
                    </span>
                  </span>
                  <span className="block text-xs text-muted-foreground mt-1">{f.detail}</span>
                  {f.note && <span className="block text-[11px] text-harvest mt-1">{f.note}</span>}
                </span>
                {f.target && <ChevronRight className="w-4 h-4 text-muted-foreground mt-1 shrink-0" />}
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

export default ShowcaseScreen;
