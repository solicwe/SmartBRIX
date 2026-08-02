import { useState } from 'react';
import { ArrowLeft, ArrowRight, Circle, ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';

interface InvestorPresentationScreenProps {
  onBack: () => void;
}

interface Slide {
  id: number;
  title: string;
  subtitle?: string;
  content: React.ReactNode;
  background: string;
}

const InvestorPresentationScreen = ({ onBack }: InvestorPresentationScreenProps) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides: Slide[] = [
    {
      id: 1,
      title: 'SmartBrix',
      subtitle: 'Smart Farming Platform',
      background: 'from-primary to-accent',
      content: (
        <div className="text-center text-white">
          <div className="text-7xl mb-6"></div>
          <h1 className="text-4xl font-bold mb-2">SmartBrix</h1>
          <p className="text-xl opacity-90 mb-4">ระบบฟาร์มอัจฉริยะ สำหรับผลไม้พรีเมียม</p>
          <p className="text-lg opacity-75">"วัดได้ ควบคุมได้ ขายได้ราคา"</p>
        </div>
      ),
    },
    {
      id: 2,
      title: 'ปัญหา',
      background: 'from-gray-800 to-gray-900',
      content: (
        <div className="text-white">
          <h2 className="text-3xl font-bold mb-6 text-center">ปัญหาที่เกษตรกรเจอ</h2>
          <div className="space-y-4">
            <div className="bg-white/10 rounded-xl p-4">
              <h3 className="font-bold text-xl mb-2">ควบคุมความหวานไม่ได้</h3>
              <p className="opacity-80">ผลผลิตหวานบ้างไม่หวานบ้าง ราคาไม่คงที่</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <h3 className="font-bold text-xl mb-2">ใช้น้ำและปุ๋ยเกินจำเป็น</h3>
              <p className="opacity-80">ต้นทุนสูง แต่ผลลัพธ์ไม่แน่นอน</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <h3 className="font-bold text-xl mb-2">ตรวจแปลงบ่อย เหนื่อย</h3>
              <p className="opacity-80">ต้องคอยดูแลตลอด ไม่มีเวลาทำอย่างอื่น</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 3,
      title: 'Solution',
      background: 'from-primary to-primary/80',
      content: (
        <div className="text-white">
          <h2 className="text-3xl font-bold mb-6 text-center">SmartBrix คือคำตอบ</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 rounded-xl p-4 text-center">
              <div className="text-4xl mb-2"></div>
              <h3 className="font-bold">Real-time Monitoring</h3>
              <p className="text-sm opacity-80">ดูค่าเซนเซอร์สด</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4 text-center">
              <div className="text-4xl mb-2"></div>
              <h3 className="font-bold">Remote Control</h3>
              <p className="text-sm opacity-80">สั่งงานจากมือถือ</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4 text-center">
              <div className="text-4xl mb-2"></div>
              <h3 className="font-bold">Auto Control</h3>
              <p className="text-sm opacity-80">ควบคุมอัตโนมัติ</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4 text-center">
              <div className="text-4xl mb-2"></div>
              <h3 className="font-bold">Brix Tracking</h3>
              <p className="text-sm opacity-80">ติดตามความหวาน</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 4,
      title: 'Features',
      background: 'from-accent to-accent/80',
      content: (
        <div className="text-white">
          <h2 className="text-3xl font-bold mb-6 text-center">ฟีเจอร์หลัก</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3 bg-white/10 rounded-xl p-3">
              <div>
                <h3 className="font-bold">เซนเซอร์ 4 ตัว</h3>
                <p className="text-sm opacity-80">อุณหภูมิ ความชื้น แสง pH</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white/10 rounded-xl p-3">
              <div>
                <h3 className="font-bold">ควบคุมปั๊ม/วาล์ว/พัดลม</h3>
                <p className="text-sm opacity-80">เปิด-ปิดอัตโนมัติตามเงื่อนไข</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white/10 rounded-xl p-3">
              <div>
                <h3 className="font-bold">บันทึก Brix ด้วยมือ</h3>
                <p className="text-sm opacity-80">วัดด้วย Refractometer กราฟแนวโน้ม</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white/10 rounded-xl p-3">
              <div>
                <h3 className="font-bold">Recipe Marketplace</h3>
                <p className="text-sm opacity-80">ซื้อ-ขายสูตรปลูกจากชุมชน</p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 5,
      title: 'Hardware',
      background: 'from-gray-700 to-gray-800',
      content: (
        <div className="text-white">
          <h2 className="text-3xl font-bold mb-6 text-center">Hardware ที่ใช้</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-3xl mb-2"></div>
              <p className="font-medium">DHT22</p>
              <p className="text-xs opacity-70">อุณหภูมิ/ความชื้น</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-3xl mb-2"></div>
              <p className="font-medium">Capacitive Sensor</p>
              <p className="text-xs opacity-70">ความชื้นดิน</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-3xl mb-2"></div>
              <p className="font-medium">BH1750</p>
              <p className="text-xs opacity-70">วัดแสง</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-3xl mb-2"></div>
              <p className="font-medium">PH-4502C</p>
              <p className="text-xs opacity-70">วัด pH</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-3xl mb-2"></div>
              <p className="font-medium">Relay 4ch</p>
              <p className="text-xs opacity-70">ควบคุมอุปกรณ์</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-3xl mb-2"></div>
              <p className="font-medium">Refractometer</p>
              <p className="text-xs opacity-70">วัด Brix (มือ)</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 6,
      title: 'Business Model',
      background: 'from-primary to-accent',
      content: (
        <div className="text-white">
          <h2 className="text-3xl font-bold mb-6 text-center">รายได้</h2>
          <div className="space-y-4">
            <div className="bg-white/10 rounded-xl p-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-xl">ขาย Hardware Kit</h3>
                <span className="text-2xl font-bold">฿5,999</span>
              </div>
              <p className="opacity-80 mt-1">ชุดเซนเซอร์ + Controller</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-xl">Subscription</h3>
                <span className="text-2xl font-bold">฿299/เดือน</span>
              </div>
              <p className="opacity-80 mt-1">Premium features + Cloud</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-xl">Commission</h3>
                <span className="text-2xl font-bold">10%</span>
              </div>
              <p className="opacity-80 mt-1">จากการขายสูตรใน Marketplace</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 7,
      title: 'Traction',
      background: 'from-accent to-harvest',
      content: (
        <div className="text-white">
          <h2 className="text-3xl font-bold mb-6 text-center">ตัวเลขเบื้องต้น</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 rounded-xl p-4 text-center">
              <p className="text-4xl font-bold">50+</p>
              <p className="opacity-80">Beta Users</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4 text-center">
              <p className="text-4xl font-bold">+23%</p>
              <p className="opacity-80">Brix เพิ่มขึ้น</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4 text-center">
              <p className="text-4xl font-bold">-35%</p>
              <p className="opacity-80">ใช้น้ำลดลง</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4 text-center">
              <p className="text-4xl font-bold">4.8</p>
              <p className="opacity-80">User Rating</p>
            </div>
          </div>
          <div className="mt-6 p-4 bg-white/10 rounded-xl text-center">
            <p className="text-lg">"รายได้เพิ่ม 40% เพราะผลไม้หวานขึ้น ขายได้ราคาดี"</p>
            <p className="text-sm opacity-70 mt-2">- คุณสมชาย, เกษตรกรเมลอน นครปฐม</p>
          </div>
        </div>
      ),
    },
    {
      id: 8,
      title: 'Ask',
      background: 'from-primary to-primary/80',
      content: (
        <div className="text-white text-center">
          <h2 className="text-3xl font-bold mb-6">เราต้องการ</h2>
          <div className="bg-white/10 rounded-2xl p-6 mb-6">
            <p className="text-5xl font-bold mb-2">฿2M</p>
            <p className="text-xl opacity-90">Seed Round</p>
          </div>
          <div className="space-y-3 text-left">
            <div className="flex items-center gap-3">
              <span>40% - พัฒนา Product & Hardware</span>
            </div>
            <div className="flex items-center gap-3">
              <span>30% - Marketing & Sales</span>
            </div>
            <div className="flex items-center gap-3">
              <span>20% - Team Building</span>
            </div>
            <div className="flex items-center gap-3">
              <span>10% - Operations</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 9,
      title: 'Contact',
      background: 'from-gray-800 to-gray-900',
      content: (
        <div className="text-white text-center">
          <div className="text-7xl mb-6"></div>
          <h2 className="text-4xl font-bold mb-4">ขอบคุณครับ</h2>
          <p className="text-xl opacity-90 mb-8">มาร่วมสร้างอนาคตเกษตรกรรมไทยไปด้วยกัน</p>
          <div className="space-y-3">
            <p className="text-lg">contact@smartbrix.app</p>
            <p className="text-lg">Line: @smartbrix</p>
            <p className="text-lg">www.smartbrix.app</p>
          </div>
        </div>
      ),
    },
  ];

  const nextSlide = () => {
    setCurrentSlide(prev => Math.min(prev + 1, slides.length - 1));
  };

  const prevSlide = () => {
    setCurrentSlide(prev => Math.max(prev - 1, 0));
  };

  return (
    <div className="fixed inset-0 z-50 bg-gray-900">
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4">
        <button
          onClick={onBack}
          className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-white/70 text-sm">
          {currentSlide + 1} / {slides.length}
        </span>
      </div>

      {/* Slide Content */}
      <div
        className={`h-full flex items-center justify-center p-8 pt-16 pb-24 bg-gradient-to-br ${slides[currentSlide].background}`}
      >
        <div className="max-w-md w-full animate-fade-in" key={currentSlide}>
          {slides[currentSlide].content}
        </div>
      </div>

      {/* Progress Dots */}
      <div className="absolute bottom-20 left-0 right-0 flex justify-center gap-2">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentSlide(idx)}
            className={`w-2 h-2 rounded-full transition-all ${
              idx === currentSlide ? 'bg-white w-6' : 'bg-white/30'
            }`}
          />
        ))}
      </div>

      {/* Navigation */}
      <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4">
        <button
          onClick={prevSlide}
          disabled={currentSlide === 0}
          className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors disabled:opacity-30"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={nextSlide}
          disabled={currentSlide === slides.length - 1}
          className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors disabled:opacity-30"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default InvestorPresentationScreen;
