import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, Area, AreaChart } from 'recharts';
import { Battery, Wifi, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface DeviceHistoryGraphsProps {
  deviceId: string;
  deviceName: string;
}

// Generate mock 7-day history data
const generateHistoryData = (deviceId: string) => {
  const now = new Date();
  const data = [];

  // Different patterns based on device ID for demo
  const batteryBase = deviceId === '5' ? 15 : 80;
  const batteryDrain = deviceId === '5' ? 0.5 : 2;
  const signalBase = deviceId === '5' ? 1 : 4;

  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);

    const dayVariation = Math.sin(i * 0.5) * 5;
    const randomVariation = Math.random() * 10 - 5;

    data.push({
      day: date.toLocaleDateString('th-TH', { weekday: 'short' }),
      date: date.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }),
      battery: Math.max(5, Math.min(100, batteryBase + (6 - i) * batteryDrain + dayVariation + randomVariation)),
      signal: Math.max(1, Math.min(5, signalBase + Math.round(dayVariation / 10))),
    });
  }

  return data;
};

const DeviceHistoryGraphs = ({ deviceId, deviceName }: DeviceHistoryGraphsProps) => {
  const historyData = generateHistoryData(deviceId);

  const currentBattery = historyData[historyData.length - 1].battery;
  const prevBattery = historyData[historyData.length - 2].battery;
  const batteryTrend = currentBattery - prevBattery;

  const currentSignal = historyData[historyData.length - 1].signal;
  const avgSignal = historyData.reduce((acc, d) => acc + d.signal, 0) / historyData.length;

  const getBatteryColor = (value: number) => {
    if (value > 50) return 'hsl(var(--primary))';
    if (value > 20) return 'hsl(var(--alert))';
    return 'hsl(var(--destructive))';
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-lg p-2 shadow-lg text-xs">
          <p className="font-medium text-foreground">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {entry.name === 'signal' ? `${entry.value}/5` : `${Math.round(entry.value)}%`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      {/* Battery History */}
      <div className="premium-card p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Battery className={`w-4 h-4 ${
              currentBattery > 50 ? 'text-primary' :
              currentBattery > 20 ? 'text-alert' : 'text-destructive'
            }`} />
            แบตเตอรี่ (7 วัน)
          </h4>
          <div className="flex items-center gap-1.5">
            <span className={`text-sm font-bold ${
              currentBattery > 50 ? 'text-primary' :
              currentBattery > 20 ? 'text-alert' : 'text-destructive'
            }`}>
              {Math.round(currentBattery)}%
            </span>
            {batteryTrend > 1 ? (
              <TrendingUp className="w-4 h-4 text-primary" />
            ) : batteryTrend < -1 ? (
              <TrendingDown className="w-4 h-4 text-destructive" />
            ) : (
              <Minus className="w-4 h-4 text-muted-foreground" />
            )}
          </div>
        </div>

        <div className="h-32">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={historyData}>
              <defs>
                <linearGradient id="batteryGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={getBatteryColor(currentBattery)} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={getBatteryColor(currentBattery)} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
              />
              <YAxis
                domain={[0, 100]}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                width={30}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="battery"
                name="battery"
                stroke={getBatteryColor(currentBattery)}
                strokeWidth={2}
                fill="url(#batteryGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <p className="text-xs text-muted-foreground mt-2">
          {batteryTrend < -5
            ? 'แบตเตอรี่ลดลงเร็ว ควรตรวจสอบการตั้งค่า'
            : batteryTrend > 0
              ? 'ชาร์จแบตเตอรี่เมื่อเร็วๆ นี้'
              : 'แบตเตอรี่คงที่'}
        </p>
      </div>

      {/* Signal Strength History */}
      <div className="premium-card p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Wifi className="w-4 h-4 text-primary" />
            สัญญาณ (7 วัน)
          </h4>
          <div className="flex items-center gap-1.5">
            <div className="flex items-end gap-0.5 h-4">
              {[1, 2, 3, 4, 5].map((bar) => (
                <div
                  key={bar}
                  className={`w-1 rounded-sm transition-colors ${
                    bar <= currentSignal ? 'bg-primary' : 'bg-muted'
                  }`}
                  style={{ height: `${bar * 3 + 2}px` }}
                />
              ))}
            </div>
            <span className="text-sm font-bold text-primary ml-1">{currentSignal}/5</span>
          </div>
        </div>

        <div className="h-32">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={historyData}>
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
              />
              <YAxis
                domain={[0, 5]}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                width={30}
                ticks={[1, 2, 3, 4, 5]}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="stepAfter"
                dataKey="signal"
                name="signal"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={{ fill: 'hsl(var(--primary))', strokeWidth: 0, r: 3 }}
                activeDot={{ r: 5, fill: 'hsl(var(--primary))' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <p className="text-xs text-muted-foreground mt-2">
          {avgSignal >= 4
            ? 'สัญญาณดีมาก'
            : avgSignal >= 3
              ? 'สัญญาณปานกลาง'
              : 'สัญญาณอ่อน ควรย้ายตำแหน่ง Hub'}
        </p>
      </div>
    </div>
  );
};

export default DeviceHistoryGraphs;
