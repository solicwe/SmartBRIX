import { useState } from 'react';
import HomeHeader from '@/components/HomeHeader';
import AlertCarousel from '@/components/AlertCarousel';
import OverviewDonut from '@/components/OverviewDonut';
import AlertsModal from '@/components/AlertsModal';
import DailyReportModal from '@/components/DailyReportModal';
import FlavorRecipeLibrary, { FlavorProfile } from '@/components/FlavorRecipeLibrary';
import ActivityLog from '@/components/ActivityLog';
import { toast } from 'sonner';
import { useFarm } from '@/hooks/useFarm';
import { deriveAlerts, statusCounts } from '@/lib/backend/farm';
import AssistantPanel from '@/components/AssistantPanel';
import { Calculator, Sparkles, Leaf, Bell, TrendingUp, BarChart3, Bug, CloudRain, DollarSign, Cpu, TestTube, FileText } from 'lucide-react';

interface HomeScreenProps {
  handle: string;
  onNavigateToPot: (potId: string) => void;
  onNavigateToAnalytics: () => void;
  onNavigateToCostCalculator?: () => void;
  onNavigateToGrowthTimeline?: () => void;
  onNavigateToSeasonalRecommend?: () => void;
  onNavigateToAlerts?: () => void;
  onNavigateToBrixRecord?: () => void;
  onNavigateToDevices?: () => void;
  onNavigateToPlans?: () => void;
  onNavigateToShowcase?: () => void;
}

const HomeScreen = ({
  handle,
  onNavigateToPot,
  onNavigateToAnalytics,
  onNavigateToCostCalculator,
  onNavigateToGrowthTimeline,
  onNavigateToSeasonalRecommend,
  onNavigateToAlerts,
  onNavigateToBrixRecord,
  onNavigateToDevices,
  onNavigateToPlans,
  onNavigateToShowcase,
}: HomeScreenProps) => {
  const { farm } = useFarm();
  const alerts = deriveAlerts(farm).map((a) => ({ ...a, time: 'ตอนนี้' }));
  const counts = statusCounts(farm);
  const donutData = [
    { name: 'กำลังเติบโต', value: counts.growing, color: 'hsl(145, 100%, 39%)' },
    { name: 'ช่วง Stress', value: counts.stressed, color: 'hsl(24, 100%, 50%)' },
    { name: 'พร้อมเก็บเกี่ยว', value: counts.ready, color: 'hsl(45, 100%, 51%)' },
  ];
  const lastRecord = [...farm.records].sort((x, y) => x.at.localeCompare(y.at)).pop();
  const lowBattery = farm.devices.filter((d) => d.online && d.battery < d.batteryAlertBelow).length;
  const offline = farm.devices.filter((d) => !d.online).length;
  const [showAlertsModal, setShowAlertsModal] = useState(false);
  const [showDailyReport, setShowDailyReport] = useState(false);
  const [showFlavorLibrary, setShowFlavorLibrary] = useState(false);
  const [showActivityLog, setShowActivityLog] = useState(false);

  const handleAlertClick = (potId: string) => {
    if (!potId) {
      onNavigateToDevices?.();
      return;
    }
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
      {onNavigateToShowcase && (
        <section className="px-5 pb-2">
          <button
            onClick={onNavigateToShowcase}
            className="w-full rounded-2xl p-4 text-left text-white bg-gradient-to-r from-primary to-accent shadow-soft-md active:scale-[0.99] transition-transform"
          >
            <span className="flex items-center gap-1.5 text-sm opacity-90"><Sparkles className="w-4 h-4" /> SmartBrix ทำอะไรได้บ้าง</span>
            <span className="block text-lg font-bold">ดูฟีเจอร์ทั้งหมด แล้วกดลองได้ทันที</span>
          </button>
        </section>
      )}
      <AlertCarousel
        alerts={alerts}
        onAlertClick={handleAlertClick}
        onViewAll={() => onNavigateToAlerts ? onNavigateToAlerts() : setShowAlertsModal(true)}
      />
      <OverviewDonut data={donutData} />

      {/* Ask or command the farm in Thai, by text or voice */}
      <section className="px-5 py-3">
        <AssistantPanel compact onUpgrade={onNavigateToPlans} />
      </section>

      {/* Hardware Status Button */}
      <button
        onClick={onNavigateToDevices}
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
            onClick={onNavigateToDevices}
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
              <p className="text-2xl font-bold text-primary">{farm.pots.length}</p>
              <p className="text-xs text-muted-foreground">กระถางทั้งหมด</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-accent/5">
              <TrendingUp className="w-5 h-5 text-accent mx-auto mb-1" />
              <p className="text-2xl font-bold text-accent">{lastRecord ? `${lastRecord.value}°` : '-'}</p>
              <p className="text-xs text-muted-foreground truncate">
                Brix ล่าสุด{lastRecord ? ` (${farm.pots.find((p) => p.id === lastRecord.potId)?.name ?? ''})` : ''}
              </p>
            </div>
            <div className="text-center p-3 rounded-xl bg-primary/5">
              <BarChart3 className="w-5 h-5 text-primary mx-auto mb-1" />
              <p className="text-2xl font-bold text-primary">{counts.ready}</p>
              <p className="text-xs text-muted-foreground">พร้อมเก็บเกี่ยว</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-alert/5">
              <Bug className="w-5 h-5 text-alert mx-auto mb-1" />
              <p className="text-2xl font-bold text-alert">{lowBattery + offline}</p>
              <p className="text-xs text-muted-foreground">อุปกรณ์ต้องดูแล</p>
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
              <p className="text-sm text-muted-foreground">น้ำ อุณหภูมิ เก็บเกี่ยว อุปกรณ์</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-alert text-white text-sm font-bold">{alerts.length}</span>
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
              <h3 className="font-semibold text-foreground">สภาพในแปลงตอนนี้</h3>
              <p className="text-sm text-muted-foreground">
                {farm.pots.length
                  ? `อุณหภูมิเฉลี่ย ${Math.round(farm.pots.reduce((t, p) => t + p.temperature, 0) / farm.pots.length)}°C • ความชื้นอากาศ ${Math.round(farm.pots.reduce((t, p) => t + p.humidity, 0) / farm.pots.length)}% • ความชื้นดิน ${Math.round(farm.pots.reduce((t, p) => t + p.moisture, 0) / farm.pots.length)}%`
                  : 'ยังไม่มีกระถาง'}
              </p>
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
