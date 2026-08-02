import { useEffect, useState } from 'react';

interface CircularGaugeProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  unit?: string;
  isStressed?: boolean;
}

const CircularGauge = ({
  value,
  max = 100,
  size = 200,
  strokeWidth = 12,
  label = "Moisture",
  unit = "%",
  isStressed = false,
}: CircularGaugeProps) => {
  const [animatedValue, setAnimatedValue] = useState(0);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const percentage = (animatedValue / max) * 100;
  const offset = circumference - (percentage / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedValue(value);
    }, 100);
    return () => clearTimeout(timer);
  }, [value]);

  const statusText = isStressed ? "Stress Mode" : "Growth Mode";
  const statusEmoji = isStressed ? "" : "other";

  return (
    <div className="relative flex flex-col items-center justify-center">
      {/* Outer Glow Ring */}
      <div
        className={`absolute rounded-full blur-xl opacity-30 ${isStressed ? 'alert-pulse' : 'status-pulse'}`}
        style={{
          width: size + 40,
          height: size + 40,
          background: isStressed
            ? 'radial-gradient(circle, hsl(var(--alert)) 0%, transparent 70%)'
            : 'radial-gradient(circle, hsl(var(--primary)) 0%, transparent 70%)'
        }}
      />

      <svg
        width={size}
        height={size}
        className="transform -rotate-90 relative z-10"
      >
        {/* Background Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth={strokeWidth}
          opacity={0.3}
        />

        {/* Progress Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={isStressed ? "hsl(var(--alert))" : "hsl(var(--primary))"}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="gauge-ring"
          style={{
            filter: isStressed
              ? 'drop-shadow(0 0 8px hsl(var(--alert)))'
              : 'drop-shadow(0 0 8px hsl(var(--primary)))'
          }}
        />
      </svg>

      {/* Center Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
        <span className="text-5xl font-bold text-foreground font-mono">
          {Math.round(animatedValue)}
          <span className="text-2xl text-muted-foreground">{unit}</span>
        </span>
        <span className="text-sm text-muted-foreground mt-1">{label}</span>
        <div className={`mt-3 px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 ${
          isStressed
            ? 'bg-alert/20 text-alert'
            : 'bg-primary/20 text-primary'
        }`}>
          <span>{statusEmoji}</span>
          <span>{statusText}</span>
        </div>
      </div>
    </div>
  );
};

export default CircularGauge;
