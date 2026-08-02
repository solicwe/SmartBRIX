import { Droplets } from 'lucide-react';
import { useState } from 'react';

interface WaterButtonProps {
  onWater?: () => void;
}

const WaterButton = ({ onWater }: WaterButtonProps) => {
  const [isWatering, setIsWatering] = useState(false);

  const handleClick = () => {
    if (isWatering) return;

    setIsWatering(true);
    onWater?.();

    setTimeout(() => {
      setIsWatering(false);
    }, 3000);
  };

  return (
    <button
      onClick={handleClick}
      disabled={isWatering}
      className={`fab-button ${isWatering ? 'animate-pulse' : ''}`}
      aria-label="Water Now"
    >
      <Droplets className={`w-7 h-7 text-primary-foreground ${isWatering ? 'animate-bounce' : ''}`} />

      {/* Ripple effect when watering */}
      {isWatering && (
        <>
          <span className="absolute inset-0 rounded-full border-2 border-primary animate-ping opacity-75" />
          <span className="absolute inset-0 rounded-full border border-primary animate-ping opacity-50" style={{ animationDelay: '0.3s' }} />
        </>
      )}
    </button>
  );
};

export default WaterButton;
