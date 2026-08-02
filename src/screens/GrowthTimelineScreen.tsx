import { useState } from 'react';
import { ChevronLeft, Sprout, Sun, Droplets, Scissors, CheckCircle2, Circle, Clock, AlertTriangle } from 'lucide-react';

interface GrowthTimelineScreenProps {
  onBack?: () => void;
}

interface TimelineStage {
  id: string;
  name: string;
  nameTh: string;
  duration: string;
  status: 'completed' | 'current' | 'upcoming';
  description: string;
  tasks: string[];
  icon: React.ReactNode;
  progress?: number;
}

const GrowthTimelineScreen = ({ onBack }: GrowthTimelineScreenProps) => {
  const [selectedPlant] = useState('melon');

  const stages: TimelineStage[] = [
    {
      id: 'germination',
      name: 'Germination',
      nameTh: 'งอก',
      duration: 'วันที่ 1-7',
      status: 'completed',
      description: 'เมล็ดเริ่มงอกและพัฒนารากแรก',
      tasks: ['แช่เมล็ดในน้ำ 6-8 ชม.', 'ปลูกลงวัสดุเพาะ', 'รักษาความชื้น 80%', 'อุณหภูมิ 25-30°C'],
      icon: <Sprout className="w-5 h-5" />,
    },
    {
      id: 'seedling',
      name: 'Seedling',
      nameTh: 'ต้นกล้า',
      duration: 'วันที่ 8-21',
      status: 'completed',
      description: 'ต้นกล้าพัฒนาใบจริงและรากที่แข็งแรง',
      tasks: ['ให้แสง 12-14 ชม./วัน', 'ให้ปุ๋ยเจือจาง 1/4', 'ย้ายปลูกเมื่อใบจริง 2-3 ใบ', 'ระวังโรครากเน่า'],
      icon: <Sun className="w-5 h-5" />,
    },
    {
      id: 'vegetative',
      name: 'Vegetative',
      nameTh: 'เจริญเติบโต',
      duration: 'วันที่ 22-50',
      status: 'current',
      description: 'ต้นเจริญเติบโตเต็มที่ พัฒนาใบและลำต้น',
      tasks: ['เพิ่มปุ๋ย N สูง', 'ให้น้ำสม่ำเสมอ', 'ตัดแต่งยอดแขนง', 'เฝ้าระวังแมลง'],
      icon: <Droplets className="w-5 h-5" />,
      progress: 65,
    },
    {
      id: 'flowering',
      name: 'Flowering',
      nameTh: 'ออกดอก',
      duration: 'วันที่ 51-65',
      status: 'upcoming',
      description: 'ต้นเริ่มออกดอกและผสมเกสร',
      tasks: ['ลดไนโตรเจน เพิ่ม P-K', 'ช่วยผสมเกสรด้วยมือ', 'เลือกเก็บผล 2-3 ผล/ต้น', 'รักษาความชื้น 60%'],
      icon: <Sun className="w-5 h-5" />,
    },
    {
      id: 'fruiting',
      name: 'Fruiting',
      nameTh: 'ติดผล',
      duration: 'วันที่ 66-85',
      status: 'upcoming',
      description: 'ผลเจริญเติบโตและพัฒนาความหวาน',
      tasks: ['เพิ่ม K สูง', 'ลดน้ำ 30% (Stress Mode)', 'รองผลด้วยตาข่าย', 'วัด Brix ทุก 3 วัน'],
      icon: <Droplets className="w-5 h-5" />,
    },
    {
      id: 'harvest',
      name: 'Harvest',
      nameTh: 'เก็บเกี่ยว',
      duration: 'วันที่ 86-90',
      status: 'upcoming',
      description: 'ผลสุกพร้อมเก็บเกี่ยว',
      tasks: ['ตรวจ Brix ≥ 14°', 'เช็คสีผิว/กลิ่น', 'เก็บเกี่ยวตอนเช้า', 'จัดเก็บที่ 10-15°C'],
      icon: <Scissors className="w-5 h-5" />,
    },
  ];

  const currentStage = stages.find(s => s.status === 'current');
  const completedCount = stages.filter(s => s.status === 'completed').length;
  const progressPercent = ((completedCount + (currentStage?.progress || 0) / 100) / stages.length) * 100;

  return (
    <div className="flex flex-col min-h-screen pb-24">
      {/* Header */}
      <header className="px-5 py-4">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-card shadow-soft-md hover:shadow-soft-lg transition-shadow"
            >
              <ChevronLeft className="w-5 h-5 text-foreground" />
            </button>
          )}
          <div>
            <h1 className="text-xl font-bold text-foreground">ไทม์ไลน์การปลูก</h1>
            <p className="text-sm text-muted-foreground">แสดงขั้นตอนจากเพาะจนเก็บเกี่ยว</p>
          </div>
        </div>
      </header>

      {/* Current Plant Card */}
      <section className="px-5 py-3">
        <div className="premium-card p-4 bg-gradient-to-br from-primary/10 to-accent/5 border border-primary/20">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/50 flex items-center justify-center text-4xl">

            </div>
            <div className="flex-1">
              <h3 className="font-bold text-foreground">เมลอน Honeydew</h3>
              <p className="text-sm text-muted-foreground">แปลง A - กระถาง #01-12</p>
              <div className="mt-2">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">ความคืบหน้า</span>
                  <span className="font-medium text-primary">{progressPercent.toFixed(0)}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Current Stage Highlight */}
      {currentStage && (
        <section className="px-5 py-3">
          <div className="premium-card p-4 border-2 border-primary bg-primary/5">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 rounded-xl bg-primary/20 text-primary">
                {currentStage.icon}
              </div>
              <div>
                <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-medium">ปัจจุบัน</span>
                <h3 className="font-bold text-foreground">{currentStage.nameTh} - {currentStage.name}</h3>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-3">{currentStage.description}</p>

            <div className="space-y-2">
              <p className="text-xs font-medium text-foreground">สิ่งที่ต้องทำ:</p>
              {currentStage.tasks.map((task, idx) => (
                <div key={idx} className="flex items-center gap-2 text-sm">
                  <Circle className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{task}</span>
                </div>
              ))}
            </div>

            {currentStage.progress && (
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">ความคืบหน้าขั้นตอนนี้</span>
                  <span className="font-medium text-primary">{currentStage.progress}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${currentStage.progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Timeline */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">ขั้นตอนทั้งหมด</h2>
        <div className="space-y-0">
          {stages.map((stage, index) => (
            <div key={stage.id} className="relative">
              {/* Connector Line */}
              {index < stages.length - 1 && (
                <div
                  className={`absolute left-6 top-12 w-0.5 h-full -translate-x-1/2 ${
                    stage.status === 'completed' ? 'bg-primary' : 'bg-border'
                  }`}
                />
              )}

              {/* Stage Card */}
              <div className={`premium-card p-4 mb-3 relative ${
                stage.status === 'current' ? 'border-2 border-primary' : ''
              }`}>
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    stage.status === 'completed'
                      ? 'bg-primary/20 text-primary'
                      : stage.status === 'current'
                        ? 'bg-accent/20 text-accent'
                        : 'bg-muted text-muted-foreground'
                  }`}>
                    {stage.status === 'completed' ? (
                      <CheckCircle2 className="w-6 h-6" />
                    ) : (
                      stage.icon
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-foreground">{stage.nameTh}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        stage.status === 'completed'
                          ? 'bg-primary/10 text-primary'
                          : stage.status === 'current'
                            ? 'bg-accent/10 text-accent'
                            : 'bg-muted text-muted-foreground'
                      }`}>
                        {stage.status === 'completed' ? 'เสร็จสิ้น' : stage.status === 'current' ? 'กำลังดำเนินการ' : 'รอดำเนินการ'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                      <Clock className="w-3 h-3" />
                      <span>{stage.duration}</span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{stage.description}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Upcoming Alert */}
      <section className="px-5 py-3">
        <div className="premium-card p-4 bg-harvest/5 border border-harvest/20">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-harvest/20">
              <AlertTriangle className="w-5 h-5 text-harvest" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">กำลังจะถึง: ออกดอก</h3>
              <p className="text-sm text-muted-foreground">อีก 7 วัน - เตรียมลดปุ๋ย N และเพิ่ม P-K</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default GrowthTimelineScreen;
