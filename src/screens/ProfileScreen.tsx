import { useState } from 'react';
import { LayoutGrid, ChevronRight, Bell, Shield, HelpCircle, LogOut, Volume2, Smartphone, User, Check, Crown, Edit3, Receipt } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import SubscriptionModal from '@/components/SubscriptionModal';
import { useAuth } from '@/hooks/useAuth';
import HandleChangeModal from '@/components/HandleChangeModal';
import { useNotifications } from '@/hooks/useNotifications';
import { nameSchema } from '@/lib/backend/schemas';
import { useFarm } from '@/hooks/useFarm';
import { statusCounts, summarize } from '@/lib/backend/farm';

interface ProfileScreenProps {
  onNavigateToOrders?: () => void;
  onNavigateToDevices?: () => void;
  onNavigateToShowcase?: () => void;
}

const ProfileScreen = ({ onNavigateToOrders, onNavigateToDevices, onNavigateToShowcase }: ProfileScreenProps) => {
  const { user, subscription, signOut, updateProfile } = useAuth();
  const { farm } = useFarm();
  const counts = statusCounts(farm);
  const grades = farm.pots.map((p) => summarize(farm, p.id)?.grade).filter(Boolean) as string[];
  const gradeScore: Record<string, number> = { 'A+': 4, A: 3, B: 2, C: 1 };
  const avg = grades.length ? grades.reduce((t, g) => t + gradeScore[g], 0) / grades.length : 0;
  const avgGrade = !grades.length ? '-' : avg >= 3.5 ? 'A+' : avg >= 2.5 ? 'A' : avg >= 1.5 ? 'B' : 'C';
  const { preferences, updatePreference } = useNotifications();
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showHandleChange, setShowHandleChange] = useState(false);
  const [showSubscription, setShowSubscription] = useState(false);
  const [userName, setUserName] = useState(user?.name ?? '');

  const userEmail = user?.email ?? '';
  const handle = user?.handle ?? '';
  const currentPlan = subscription?.plan ?? user?.plan ?? 'free';

  const handleNotificationsChange = (checked: boolean) => {
    updatePreference('pushEnabled', checked);
    toast.success(checked ? 'เปิดการแจ้งเตือนแล้ว' : 'ปิดการแจ้งเตือนแล้ว');
  };

  const handleSoundChange = (checked: boolean) => {
    updatePreference('soundEnabled', checked);
  };

  const handlePrivacy = () => {
    toast.info('ความเป็นส่วนตัวและความปลอดภัย', {
      description: 'รหัสผ่านถูกแฮชด้วย PBKDF2 และไม่มีการเก็บหมายเลขบัตร',
    });
  };

  const handleHelp = () => {
    toast.info('ช่วยเหลือและสนับสนุน', {
      description: 'ติดต่อเราที่ support@smartbrix.app',
    });
  };

  const handleLogout = () => {
    signOut();
    toast.success('ออกจากระบบแล้ว');
  };

  const handleSaveProfile = () => {
    const parsed = nameSchema.safeParse(userName);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }

    updateProfile({ name: parsed.data });
    setUserName(parsed.data);
    setShowEditProfile(false);
    toast.success('อัปเดตโปรไฟล์แล้ว');
  };


  return (
    <div className="flex flex-col min-h-screen pb-24">
      {/* Header */}
      <header className="px-5 py-4">
        <h1 className="text-xl font-bold text-foreground">โปรไฟล์</h1>
      </header>

      {/* Farm Name Card */}
      <section className="px-5 py-3">
        <div className="premium-card p-4 bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div>
                <p className="text-xs text-muted-foreground">ชื่อฟาร์มของคุณ</p>
                <p className="font-bold text-foreground text-lg">@{handle}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  เปลี่ยนได้อีก {user?.handleChangesLeft ?? 0} ครั้ง
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowHandleChange(true)}
              className="p-2 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors"
            >
              <Edit3 className="w-5 h-5 text-primary" />
            </button>
          </div>
        </div>
      </section>

      {/* User Card */}
      <section className="px-5 py-3">
        <button
          onClick={() => setShowEditProfile(true)}
          className="w-full premium-card p-5 text-left hover:shadow-soft-lg transition-shadow"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-3xl text-white font-bold">
              {userName.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-foreground">{userName}</h2>
              <p className="text-sm text-muted-foreground">{userEmail}</p>
              <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
               {currentPlan === 'pro' ? 'Pro Member' : 'Free Plan'}
              </span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </div>
        </button>
      </section>

      {/* Subscription Card */}
      <section className="px-5 py-3">
        <button
          onClick={() => setShowSubscription(true)}
          className="w-full premium-card p-4 bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20 hover:shadow-soft-lg transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-primary/10">
              <Crown className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-semibold text-foreground">
                {currentPlan === 'pro' ? 'Pro Member' : 'อัปเกรดเป็น Pro'}
              </h3>
              <p className="text-sm text-muted-foreground">
                {currentPlan === 'pro' ? 'ใช้งานได้ทุกฟีเจอร์' : 'ปลดล็อกฟีเจอร์พิเศษทั้งหมด'}
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </div>
        </button>
      </section>

      {/* Stats */}
      <section className="px-5 py-3">
        <div className="grid grid-cols-3 gap-3">
          <div className="premium-card p-4 text-center">
            <p className="text-2xl font-bold text-primary">{farm.pots.length}</p>
            <p className="text-xs text-muted-foreground">กระถางที่ใช้งาน</p>
          </div>
          <div className="premium-card p-4 text-center">
            <p className="text-2xl font-bold text-accent">{counts.ready}</p>
            <p className="text-xs text-muted-foreground">พร้อมเก็บเกี่ยว</p>
          </div>
          <div className="premium-card p-4 text-center">
            <p className="text-2xl font-bold text-harvest">{avgGrade}</p>
            <p className="text-xs text-muted-foreground">เกรดเฉลี่ย</p>
          </div>
        </div>
      </section>

      {/* Settings List */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">การตั้งค่า</h2>
        <div className="premium-card overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium text-foreground">การแจ้งเตือน</span>
            </div>
            <Switch
              checked={preferences.pushEnabled}
              onCheckedChange={handleNotificationsChange}
            />
          </div>
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-3">
              <Volume2 className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium text-foreground">เสียงแจ้งเตือน</span>
            </div>
            <Switch
              checked={preferences.soundEnabled}
              onCheckedChange={handleSoundChange}
            />
          </div>
          <button
            onClick={onNavigateToShowcase}
            className="w-full flex items-center justify-between p-4 border-b border-border hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <LayoutGrid className="w-5 h-5 text-primary" />
              <span className="font-medium text-foreground">ฟีเจอร์ทั้งหมดของ SmartBrix</span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
          <button
            onClick={onNavigateToDevices}
            className="w-full flex items-center justify-between p-4 border-b border-border hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium text-foreground">อุปกรณ์ IoT</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-primary font-medium">{farm.devices.length} อุปกรณ์</span>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </div>
          </button>
          <button
            onClick={onNavigateToOrders}
            className="w-full flex items-center justify-between p-4 border-b border-border hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Receipt className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium text-foreground">ประวัติการสั่งซื้อ</span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
          <button
            onClick={handlePrivacy}
            className="w-full flex items-center justify-between p-4 border-b border-border hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium text-foreground">ความเป็นส่วนตัว</span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
          <button
            onClick={handleHelp}
            className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <HelpCircle className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium text-foreground">ช่วยเหลือ</span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </section>

      {/* Logout */}
      <section className="px-5 py-3">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 p-4 rounded-xl bg-destructive/10 text-destructive font-medium hover:bg-destructive/20 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          ออกจากระบบ
        </button>
      </section>

      {/* Version */}
      <p className="text-center text-xs text-muted-foreground py-4">
        SmartBrix v1.0.0
      </p>

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
            onClick={() => setShowEditProfile(false)}
          />
          <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up p-5 pb-8">
            <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-foreground">แก้ไขโปรไฟล์</h2>
              <button
                onClick={() => setShowEditProfile(false)}
                className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
              >
                <User className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">ชื่อ</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">อีเมล</label>
                {/* The email is the login identifier, so it is not editable here */}
                <input
                  type="email"
                  value={userEmail}
                  readOnly
                  className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-muted-foreground cursor-not-allowed focus:outline-none"
                />
                <p className="text-xs text-muted-foreground mt-1.5">อีเมลใช้สำหรับเข้าสู่ระบบ จึงเปลี่ยนไม่ได้</p>
              </div>
            </div>

            <button
              onClick={handleSaveProfile}
              className="w-full btn-gradient flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              บันทึก
            </button>
          </div>
        </div>
      )}

      <HandleChangeModal
        isOpen={showHandleChange}
        onClose={() => setShowHandleChange(false)}
      />

      {/* Subscription Modal */}
      <SubscriptionModal
        isOpen={showSubscription}
        onClose={() => setShowSubscription(false)}
        currentPlan={currentPlan}
      />
    </div>
  );
};

export default ProfileScreen;
