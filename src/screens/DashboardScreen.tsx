import Header from '@/components/Header';
import CircularGauge from '@/components/CircularGauge';
import DataCard from '@/components/DataCard';
import WaterButton from '@/components/WaterButton';
import { toast } from 'sonner';

interface DashboardScreenProps {
  sensorData: {
    moisture: number;
    light: number;
    temperature: number;
    humidity: number;
    brix: number;
  };
}

const DashboardScreen = ({ sensorData }: DashboardScreenProps) => {
  const isStressed = sensorData.moisture < 30;

  const handleWater = () => {
    toast.success('Watering initiated', {
      description: 'Pump activated for 3 seconds',
    });
  };

  return (
    <div className="flex flex-col min-h-screen pb-24">
      <Header title="My Smart Pot 01" isOnline={true} />

      {/* Hero Section - Circular Gauge */}
      <section className="flex-1 flex items-center justify-center px-6 py-8">
        <CircularGauge
          value={sensorData.moisture}
          size={240}
          strokeWidth={14}
          isStressed={isStressed}
        />
      </section>

      {/* Data Grid */}
      <section className="px-5 pb-6">
        <div className="grid grid-cols-2 gap-3">
          <DataCard
            icon=""
            label="Light Intensity"
            value={sensorData.light.toLocaleString()}
            unit="Lux"
            trend="stable"
            delay={100}
          />
          <DataCard
            icon=""
            label="Temperature"
            value={sensorData.temperature}
            unit="°C"
            trend="up"
            delay={150}
          />
          <DataCard
            icon=""
            label="Humidity"
            value={sensorData.humidity}
            unit="%"
            trend="stable"
            delay={200}
          />
          <DataCard
            icon=""
            label="Brix Prediction"
            value={`Est. ${sensorData.brix}`}
            unit=""
            isHighlighted={true}
            delay={250}
          />
        </div>
      </section>

      {/* FAB Water Button */}
      <WaterButton onWater={handleWater} />
    </div>
  );
};

export default DashboardScreen;
