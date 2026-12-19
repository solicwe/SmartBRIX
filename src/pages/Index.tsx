import { useState, useEffect } from 'react';
import BottomNav, { TabType } from '@/components/BottomNav';
import HomeScreen from '@/screens/HomeScreen';
import MyPotsScreen from '@/screens/MyPotsScreen';
import CreateScreen from '@/screens/CreateScreen';
import PotDetailScreen from '@/screens/PotDetailScreen';
import AnalyticsScreen from '@/screens/AnalyticsScreen';
import MarketScreen from '@/screens/MarketScreen';
import ProfileScreen from '@/screens/ProfileScreen';
import CostCalculatorScreen from '@/screens/CostCalculatorScreen';
import GrowthTimelineScreen from '@/screens/GrowthTimelineScreen';
import SeasonalRecommendScreen from '@/screens/SeasonalRecommendScreen';
import AlertsScreen from '@/screens/AlertsScreen';
import BrixRecordScreen from '@/screens/BrixRecordScreen';
import OrdersScreen from '@/screens/OrdersScreen';
import DevicesScreen from '@/screens/DevicesScreen';
import ShowcaseScreen, { type ShowcaseTarget } from '@/screens/ShowcaseScreen';
import { useFarm } from '@/hooks/useFarm';
import OnboardingWizard from '@/components/OnboardingWizard';
import { useAuth } from '@/hooks/useAuth';

type SubScreen = 'analytics' | 'cost-calculator' | 'growth-timeline' | 'seasonal-recommend' | 'alerts' | 'brix-record' | 'orders' | 'devices' | 'showcase' | null;

const Index = () => {
  const { user } = useAuth();
  const { farm } = useFarm();
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [selectedPotId, setSelectedPotId] = useState<string | null>(null);
  const [activeSubScreen, setActiveSubScreen] = useState<SubScreen>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // The farm handle is the account identity now and is set on its own screen
  // right after sign up, so this is only ever read here.
  const handle = user?.handle ?? '';

  // The wizard still covers the device and crop questions, which sign up does
  // not ask. It runs once per account.
  const onboardingKey = user ? `smartbrix.onboarded.${user.id}` : null;

  useEffect(() => {
    if (!onboardingKey) return;
    if (!localStorage.getItem(onboardingKey)) setShowOnboarding(true);
  }, [onboardingKey]);

  const finishOnboarding = () => {
    if (onboardingKey) localStorage.setItem(onboardingKey, 'true');
    setShowOnboarding(false);
  };

  const handleSelectPot = (potId: string) => {
    setSelectedPotId(potId);
    setActiveTab('pots');
  };

  const handleBackFromPot = () => {
    setSelectedPotId(null);
  };

  const handleNavigateToAnalytics = () => {
    setActiveSubScreen('analytics');
  };

  const handleNavigateToCostCalculator = () => {
    setActiveSubScreen('cost-calculator');
  };

  const handleNavigateToGrowthTimeline = () => {
    setActiveSubScreen('growth-timeline');
  };

  const handleNavigateToSeasonalRecommend = () => {
    setActiveSubScreen('seasonal-recommend');
  };

  const handleNavigateToAlerts = () => {
    setActiveSubScreen('alerts');
  };

  const handleNavigateToBrixRecord = () => {
    setActiveSubScreen('brix-record');
  };

  const handleBackFromSubScreen = () => {
    setActiveSubScreen(null);
  };

  const renderScreen = () => {
    if (activeSubScreen === 'analytics') {
      return <AnalyticsScreen onBack={handleBackFromSubScreen} />;
    }
    if (activeSubScreen === 'cost-calculator') {
      return <CostCalculatorScreen onBack={handleBackFromSubScreen} />;
    }
    if (activeSubScreen === 'growth-timeline') {
      return <GrowthTimelineScreen onBack={handleBackFromSubScreen} />;
    }
    if (activeSubScreen === 'seasonal-recommend') {
      return <SeasonalRecommendScreen onBack={handleBackFromSubScreen} />;
    }
    if (activeSubScreen === 'alerts') {
      return <AlertsScreen onBack={handleBackFromSubScreen} />;
    }
    if (activeSubScreen === 'brix-record') {
      return <BrixRecordScreen onBack={handleBackFromSubScreen} />;
    }
    if (activeSubScreen === 'showcase') {
      return <ShowcaseScreen onBack={handleBackFromSubScreen} onOpen={openFeature} />;
    }
    if (activeSubScreen === 'devices') {
      return <DevicesScreen onBack={handleBackFromSubScreen} />;
    }
    if (activeSubScreen === 'orders') {
      return <OrdersScreen onBack={handleBackFromSubScreen} />;
    }

    if (selectedPotId) {
      return <PotDetailScreen potId={selectedPotId} onBack={handleBackFromPot} />;
    }

    switch (activeTab) {
      case 'home':
        return (
          <HomeScreen
            handle={handle}
            onNavigateToPot={handleSelectPot}
            onNavigateToAnalytics={handleNavigateToAnalytics}
            onNavigateToCostCalculator={handleNavigateToCostCalculator}
            onNavigateToGrowthTimeline={handleNavigateToGrowthTimeline}
            onNavigateToSeasonalRecommend={handleNavigateToSeasonalRecommend}
            onNavigateToAlerts={handleNavigateToAlerts}
            onNavigateToBrixRecord={handleNavigateToBrixRecord}
            onNavigateToDevices={() => setActiveSubScreen('devices')}
            onNavigateToPlans={() => handleTabChange('me')}
            onNavigateToShowcase={() => setActiveSubScreen('showcase')}
          />
        );
      case 'pots':
        return <MyPotsScreen onSelectPot={handleSelectPot} />;
      case 'create':
        return <CreateScreen />;
      case 'market':
        return <MarketScreen />;
      case 'me':
        return <ProfileScreen onNavigateToOrders={() => setActiveSubScreen('orders')} onNavigateToDevices={() => setActiveSubScreen('devices')} onNavigateToShowcase={() => setActiveSubScreen('showcase')} />;
      default:
        return (
          <HomeScreen
            handle={handle}
            onNavigateToPot={handleSelectPot}
            onNavigateToAnalytics={handleNavigateToAnalytics}
            onNavigateToCostCalculator={handleNavigateToCostCalculator}
            onNavigateToGrowthTimeline={handleNavigateToGrowthTimeline}
            onNavigateToSeasonalRecommend={handleNavigateToSeasonalRecommend}
            onNavigateToAlerts={handleNavigateToAlerts}
            onNavigateToBrixRecord={handleNavigateToBrixRecord}
            onNavigateToDevices={() => setActiveSubScreen('devices')}
            onNavigateToPlans={() => handleTabChange('me')}
            onNavigateToShowcase={() => setActiveSubScreen('showcase')}
          />
        );
    }
  };

  // The feature tour opens the real screen for each feature.
  const openFeature = (target: ShowcaseTarget) => {
    setSelectedPotId(null);
    setActiveSubScreen(null);
    if (target === 'home' || target === 'pots' || target === 'create' || target === 'market' || target === 'me') {
      setActiveTab(target);
    } else if (target === 'pot') {
      setActiveTab('pots');
      setSelectedPotId(farm.pots[0]?.id ?? null);
    } else {
      setActiveSubScreen(target);
    }
    window.scrollTo(0, 0);
  };

  const handleTabChange = (tab: TabType) => {
    setSelectedPotId(null);
    setActiveSubScreen(null);
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Onboarding Wizard */}
      <OnboardingWizard
        isOpen={showOnboarding}
        onComplete={finishOnboarding}
        onClose={finishOnboarding}
      />

      <main className="max-w-lg mx-auto">
        {renderScreen()}
      </main>
      {!activeSubScreen && !showOnboarding && (
        <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
      )}
    </div>
  );
};

export default Index;
