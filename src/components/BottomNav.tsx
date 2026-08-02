import { Home, Leaf, BarChart3, User, PlusCircle } from 'lucide-react';

export type TabType = 'home' | 'pots' | 'create' | 'market' | 'me';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

const BottomNav = ({ activeTab, onTabChange }: BottomNavProps) => {
  const tabs = [
    { id: 'home' as const, icon: Home, label: 'หน้าหลัก' },
    { id: 'pots' as const, icon: Leaf, label: 'แปลงปลูก' },
    { id: 'create' as const, icon: PlusCircle, label: 'สร้างสูตร', isSpecial: true },
    { id: 'market' as const, icon: BarChart3, label: 'ตลาด' },
    { id: 'me' as const, icon: User, label: 'โปรไฟล์' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border/50 shadow-soft-lg">
      <div className="flex items-center justify-around px-2 py-2 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          if (tab.isSpecial) {
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className="flex flex-col items-center justify-center -mt-5"
              >
                <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all ${
                  isActive
                    ? 'bg-gradient-to-br from-primary to-accent scale-110'
                    : 'bg-gradient-to-br from-primary to-primary/80'
                }`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <span className={`text-[10px] font-medium mt-1 ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                  {tab.label}
                </span>
              </button>
            );
          }

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`bottom-nav-item flex-1 ${isActive ? 'active' : ''}`}
            >
              <Icon className={`w-5 h-5 transition-all duration-200 ${isActive ? 'scale-110' : ''}`} />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
