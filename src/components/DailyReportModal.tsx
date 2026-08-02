import { X, FileText, TrendingUp, Droplets, ThermometerSun } from 'lucide-react';

interface DailyReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DailyReportModal = ({ isOpen, onClose }: DailyReportModalProps) => {
  if (!isOpen) return null;

  const today = new Date().toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up p-5 pb-8 max-h-[85vh] overflow-y-auto">
        {/* Handle */}
        <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-4" />

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-accent/10">
              <FileText className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">รายงานประจำวัน</h2>
              <p className="text-sm text-muted-foreground">{today}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Summary Card */}
        <div className="premium-card p-4 mb-4 border-l-4 border-primary">
          <h3 className="font-semibold text-foreground mb-2">สรุปภาพรวม</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            วันนี้สวนทำงานได้ <span className="text-primary font-medium">ตามปกติ</span> มี 5 กระถาง
            อยู่ในโหมดเครียดเพื่อสะสมความหวาน และประหยัดน้ำได้ราว{' '}
            <span className="text-primary font-medium">12.5 ลิตร</span> ในสัปดาห์นี้
          </p>
        </div>

        {/* Key Points */}
        <div className="space-y-3 mb-4">
          <h3 className="font-semibold text-foreground">สิ่งที่ควรรู้</h3>

          <div className="premium-card p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">Brix เพิ่มขึ้น</p>
                <p className="text-sm text-muted-foreground">
                  ค่า Brix เฉลี่ยของกระถางเมลอนเพิ่มขึ้น 2.3 จุดในสัปดาห์นี้
                </p>
              </div>
            </div>
          </div>

          <div className="premium-card p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-alert/10">
                <ThermometerSun className="w-5 h-5 text-alert" />
              </div>
              <div>
                <p className="font-medium text-foreground">อุณหภูมิสูงช่วงบ่าย</p>
                <p className="text-sm text-muted-foreground">
                  โรงเรือนขึ้นไปถึง 38°C ควรเพิ่มรอบพัดลมระบายอากาศ
                </p>
              </div>
            </div>
          </div>

          <div className="premium-card p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-blue-100">
                <Droplets className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="font-medium text-foreground">การใช้น้ำ</p>
                <p className="text-sm text-muted-foreground">
                  ตั้งเวลารดน้ำตามสูตรช่วยประหยัดน้ำได้ 2.5 ลิตรเมื่อเทียบกับการรดมือ
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Suggestions */}
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">สิ่งที่ควรทำต่อ</h3>

          <div className="premium-card p-4 bg-accent/5 border border-accent/20">
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-accent">•</span>
                ยืดโหมดเครียดของเมลอน #02 อีก 2 ชั่วโมง เพื่อดัน Brix ให้ถึงเป้า
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent">•</span>
                เก็บสตรอเบอร์รี่ #03 ภายใน 48 ชั่วโมง ตอนที่ความหวานสูงสุด
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent">•</span>
                ลองเปลี่ยนมะเขือเทศแปลง B ไปใช้สูตร "หวานพิเศษ"
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyReportModal;
