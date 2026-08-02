import { useState } from 'react';
import HomeHeader from '@/components/HomeHeader';
import AlertCarousel from '@/components/AlertCarousel';
import OverviewDonut from '@/components/OverviewDonut';
import AlertsModal from '@/components/AlertsModal';
import DailyReportModal from '@/components/DailyReportModal';
import HardwareStatusPanel from '@/components/HardwareStatusPanel';
import FlavorRecipeLibrary, { FlavorProfile } from '@/components/FlavorRecipeLibrary';
import ActivityLog from '@/components/ActivityLog';
import { toast } from 'sonner';
import { Calculator, Leaf, Bell, TrendingUp, BarChart3, Bug, CloudRain, DollarSign, Cpu, TestTube, FileText } from 'lucide-react';

interface HomeScreenProps {
  handle: string;
  onNavigateToPot: (potId: string) => void;
  onNavigateToAnalytics: () => void;
  onNavigateToCostCalculator?: () => void;
  onNavigateToGrowthTimeline?: () => void;
  onNavigateToSeasonalRecommend?: () => void;
  onNavigateToAlerts?: () => void;
  onNavigateToBrixRecord?: () => void;
}

const alerts = [
  { id: '1', type: 'critical' as const, title: 'ถึงเวลารดน้ำ!', potName: 'เมลอน A', potId: 'melon-a', icon: 'water' as const, time: '2 นาทีที่แล้ว' },
  { id: '2', type: 'warning' as const, title: 'กำหนดให้ปุ๋ย', potName: 'มะเขือเทศ B', potId: 'tomato-b', icon: 'nutrient' as const, time: '15 นาทีที่แล้ว' },
  { id: '3', type: 'success' as const, title: 'พร้อมเก็บเกี่ยว!', potName: 'สตรอเบอร์รี่ #03', potId: 'strawberry-3', icon: 'harvest' as const, time: '1 ชั่วโมงที่แล้ว' },
  { id: '4', type: 'warning' as const, title: 'เตือนศัตรูพืช', potName: 'แปลง C', potId: 'plot-c', icon: 'nutrient' as const, time: '2 ชั่วโมงที่แล้ว' },
];

const donutData = [
  { name: 'โหมดเติบโต', value: 12, color: 'hsl(145, 100%, 39%)' },
  { name: 'โหมดเครียด', value: 7, color: 'hsl(24, 100%, 50%)' },
  { name: 'พร้อมเก็บเกี่ยว', value: 5, color: 'hsl(45, 100%, 51%)' },
];

const HomeScreen = ({
  handle,
  onNavigateToPot,
  onNavigateToAnalytics,
  onNavigateToCostCalculator,
  onNavigateToGrowthTimeline,
  onNavigateToSeasonalRecommend,
  onNavigateToAlerts,
  onNavigateToBrixRecord,
}: HomeScreenProps) => {
  const [showAlertsModal, setShowAlertsModal] = useState(false);
  const [showDailyReport, setShowDailyReport] = useState(false);
  const [showHardwarePanel, setShowHardwarePanel] = useState(false);
  const [showFlavorLibrary, setShowFlavorLibrary] = useState(false);
  const [showActivityLog, setShowActivityLog] = useState(false);

  const handleAlertClick = (potId: string) => {
    onNavigateToPot(potId);
  };

  const handleApplyFlavorProfile = (profile: FlavorProfile) => {
    toast.success(`ใช้สูตร "${profile.name}" แล้ว!`, {
      description: `รอบน้ำ: ${profile.wateringCycle} | พ่นหมอก: ${profile.mistingCycle}`,
    });
  };

  return (
    <div className="flex flex-col min-h-screen pb-24">
      <HomeHeader
        handle={handle}
        onNavigateToPot={onNavigateToPot}
      />
      <AlertCarousel
        alerts={alerts}
        onAlertClick={handleAlertClick}
        onViewAll={() => onNavigateToAlerts ? onNavigateToAlerts() : setShowAlertsModal(true)}
      />
      <OverviewDonut data={donutData} />

      {/* Hardware Status Button */}
      <button
        onClick={() => setShowHardwarePanel(true)}
        className="fixed bottom-24 left-4 z-30 w-14 h-14 rounded-full bg-gradient-to-br from-harvest to-primary shadow-lg flex items-center justify-center hover:scale-110 transition-transform active:scale-95"
      >
        <Cpu className="w-6 h-6 text-white" />
      </button>

      {/* Core Features */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">เครื่องมือหลัก</h2>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onNavigateToCostCalculator}
            className="premium-card p-4 flex flex-col items-start gap-2 hover:shadow-soft-lg transition-all active:scale-95 text-left"
          >
            <div className="p-2 rounded-xl bg-primary/10">
              <Calculator className="w-5 h-5 text-primary" />
            </div>
            <div>
              <span className="text-sm font-semibold text-foreground block">คำนวณต้นทุน-กำไร</span>
              <span className="text-xs text-muted-foreground">วิเคราะห์ ROI แปลงปลูก</span>
            </div>
          </button>
          <button
            onClick={onNavigateToGrowthTimeline}
            className="premium-card p-4 flex flex-col items-start gap-2 hover:shadow-soft-lg transition-all active:scale-95 text-left"
          >
            <div className="p-2 rounded-xl bg-accent/10">
              <TrendingUp className="w-5 h-5 text-accent" />
            </div>
            <div>
              <span className="text-sm font-semibold text-foreground block">ไทม์ไลน์การปลูก</span>
              <span className="text-xs text-muted-foreground">จากเพาะจนเก็บเกี่ยว</span>
            </div>
          </button>
          <button
            onClick={onNavigateToSeasonalRecommend}
            className="premium-card p-4 flex flex-col items-start gap-2 hover:shadow-soft-lg transition-all active:scale-95 text-left"
          >
            <div className="p-2 rounded-xl bg-harvest/10">
              <Leaf className="w-5 h-5 text-harvest" />
            </div>
            <div>
              <span className="text-sm font-semibold text-foreground block">แนะนำพืชตามฤดู</span>
              <span className="text-xs text-muted-foreground">ลดความเสี่ยงปลูกผิดฤดู</span>
            </div>
          </button>
          <button
            onClick={onNavigateToBrixRecord}
            className="premium-card p-4 flex flex-col items-start gap-2 hover:shadow-soft-lg transition-all active:scale-95 text-left"
          >
            <div className="p-2 rounded-xl bg-accent/10">
              <TestTube className="w-5 h-5 text-accent" />
            </div>
            <div>
              <span className="text-sm font-semibold text-foreground block">บันทึก Brix</span>
              <span className="text-xs text-muted-foreground">วัดค่าด้วย Refractometer</span>
            </div>
          </button>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">ทางลัด</h2>
        <div className="grid grid-cols-4 gap-3">
          <button
            onClick={() => setShowFlavorLibrary(true)}
            className="premium-card p-4 flex flex-col items-center gap-2 hover:shadow-soft-lg transition-all active:scale-95"
          >
            <span className="text-xs font-medium text-foreground text-center">สูตรรสชาติ</span>
          </button>
          <button
            onClick={() => setShowActivityLog(true)}
            className="premium-card p-4 flex flex-col items-center gap-2 hover:shadow-soft-lg transition-all active:scale-95"
          >
            <span className="text-xs font-medium text-foreground text-center">ประวัติ</span>
          </button>
          <button
            onClick={onNavigateToAnalytics}
            className="premium-card p-4 flex flex-col items-center gap-2 hover:shadow-soft-lg transition-all active:scale-95"
          >
            <span className="text-xs font-medium text-foreground text-center">สถิติ</span>
          </button>
          <button
            onClick={() => setShowHardwarePanel(true)}
            className="premium-card p-4 flex flex-col items-center gap-2 hover:shadow-soft-lg transition-all active:scale-95"
          >
            <span className="text-xs font-medium text-foreground text-center">อุปกรณ์</span>
          </button>
        </div>
      </section>

      {/* Today's Summary */}
      <section className="px-5 py-3">
        <div className="flex items-center justify-between mb-3">
          <h2 className="section-title">สรุปวันนี้</h2>
          <button
            onClick={() => setShowDailyReport(true)}
            className="flex items-center gap-1 text-xs font-medium text-accent hover:underline"
          >
            <FileText className="w-3.5 h-3.5" />
            ดูรายงานเต็ม
          </button>
        </div>
        <div className="premium-card p-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 rounded-xl bg-primary/5">
              <DollarSign className="w-5 h-5 text-primary mx-auto mb-1" />
              <p className="text-2xl font-bold text-primary">฿45k</p>
              <p className="text-xs text-muted-foreground">กำไรคาดการณ์/เดือน</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-accent/5">
              <TrendingUp className="w-5 h-5 text-accent mx-auto mb-1" />
              <p className="text-2xl font-bold text-accent">14.2°</p>
              <p className="text-xs text-muted-foreground">Brix ล่าสุด (บันทึก)</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-primary/5">
              <BarChart3 className="w-5 h-5 text-primary mx-auto mb-1" />
              <p className="text-2xl font-bold text-primary">5</p>
              <p className="text-xs text-muted-foreground">พร้อมเก็บเกี่ยว</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-alert/5">
              <Bug className="w-5 h-5 text-alert mx-auto mb-1" />
              <p className="text-2xl font-bold text-alert">ต่ำ</p>
              <p className="text-xs text-muted-foreground">ความเสี่ยงศัตรูพืช</p>
            </div>
          </div>
        </div>
      </section>

      {/* Alert Counter */}
      <section className="px-5 py-3">
        <button
          onClick={onNavigateToAlerts}
          className="w-full premium-card p-4 flex items-center justify-between hover:shadow-soft-lg transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-alert/10">
              <Bell className="w-5 h-5 text-alert" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-foreground">การแจ้งเตือน</h3>
              <p className="text-sm text-muted-foreground">น้ำ ปุ๋ย ศัตรูพืช</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-alert text-white text-sm font-bold">4</span>
        </button>
      </section>

      {/* Weather Alert Card */}
      <section className="px-5 py-3">
        <div className="premium-card p-4 bg-accent/5 border border-accent/20">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-accent/20">
              <CloudRain className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">พยากรณ์อากาศวันนี้</h3>
              <p className="text-sm text-muted-foreground">แดดจัด 32°C • ความชื้น 65% • ไม่มีฝน</p>
            </div>
          </div>
        </div>
      </section>

      {/* Modals */}
      <AlertsModal
        isOpen={showAlertsModal}
        onClose={() => setShowAlertsModal(false)}
        alerts={alerts}
        onAlertClick={handleAlertClick}
      />
      <DailyReportModal
        isOpen={showDailyReport}
        onClose={() => setShowDailyReport(false)}
      />
      <HardwareStatusPanel
        isOpen={showHardwarePanel}
        onClose={() => setShowHardwarePanel(false)}
      />
      <FlavorRecipeLibrary
        isOpen={showFlavorLibrary}
        onClose={() => setShowFlavorLibrary(false)}
        onApply={handleApplyFlavorProfile}
      />
      <ActivityLog
        isOpen={showActivityLog}
        onClose={() => setShowActivityLog(false)}
      />
    </div>
  );
};

export default HomeScreen;
