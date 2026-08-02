import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';
import {
  TrendingUp, Zap, Target, Droplets, ThermometerSun, Sun,
  Activity, Leaf, AlertTriangle, Battery, Wifi, ChevronRight, ChevronLeft
} from 'lucide-react';
import {
  moistureTrendData, brixTrendData, weeklyHarvestData,
  sensorHealthData, dashboardStats
} from '@/data/mockData';

// Environment overview data
const environmentData = [
  { time: '06:00', temp: 22, humidity: 65, light: 200 },
  { time: '09:00', temp: 26, humidity: 58, light: 800 },
  { time: '12:00', temp: 32, humidity: 45, light: 1200 },
  { time: '15:00', temp: 35, humidity: 40, light: 1000 },
  { time: '18:00', temp: 28, humidity: 52, light: 400 },
  { time: '21:00', temp: 24, humidity: 60, light: 50 },
];

// Status distribution
const statusDistribution = [
  { name: 'โหมดเติบโต', value: dashboardStats.growthMode, color: 'hsl(var(--primary))' },
  { name: 'โหมดเครียด', value: dashboardStats.stressedPots, color: 'hsl(var(--alert))' },
  { name: 'พร้อมเก็บเกี่ยว', value: dashboardStats.harvestReady, color: 'hsl(var(--harvest))' },
];

interface AnalyticsScreenProps {
  onBack?: () => void;
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  subValue?: string;
  trend?: 'up' | 'down' | 'stable';
  colorClass?: string;
}

const StatCard = ({ icon, label, value, subValue, trend, colorClass = 'text-primary' }: StatCardProps) => {
  const trendIcon = trend === 'up' ? '↑' : trend === 'down' ? '↓' : '';
  const trendColor = trend === 'up' ? 'text-primary' : trend === 'down' ? 'text-alert' : '';

  return (
    <div className="premium-card p-4 hover:shadow-soft-lg transition-all">
      <div className="flex items-center gap-2 mb-2">
        <div className={colorClass}>{icon}</div>
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <p className={`text-2xl font-bold ${colorClass}`}>{value}</p>
        {subValue && (
          <span className="text-xs text-muted-foreground">{subValue}</span>
        )}
        {trend && (
          <span className={`text-xs font-medium ml-1 ${trendColor}`}>{trendIcon}</span>
        )}
      </div>
    </div>
  );
};

const AnalyticsScreen = ({ onBack }: AnalyticsScreenProps) => {
  const [activeTimeRange, setActiveTimeRange] = useState<'24h' | '7d' | '30d'>('7d');

  return (
    <div className="flex flex-col min-h-screen pb-24">
      {/* Header */}
      <header className="px-5 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                onClick={onBack}
                className="p-2 rounded-xl bg-card shadow-soft-md hover:shadow-soft-lg transition-shadow"
              >
                <ChevronLeft className="w-5 h-5 text-foreground" />
              </button>
            )}
            <div>
              <h1 className="text-xl font-bold text-foreground">แดชบอร์ด</h1>
              <p className="text-sm text-muted-foreground">สรุปข้อมูลย้อนหลัง</p>
            </div>
          </div>
          <div className="flex gap-1 bg-muted rounded-lg p-1">
            {(['24h', '7d', '30d'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setActiveTimeRange(range)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                  activeTimeRange === range
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Summary of the selected period */}
      <section className="px-5 py-3">
        <div className="highlight-card p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="highlight-badge">
              <Zap className="w-3 h-3" />
              สรุปผล
            </div>
            <span className="text-xs text-muted-foreground">อัปเดต 5 นาทีที่แล้ว</span>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-foreground leading-relaxed">
             <strong>ข้อค้นพบสำคัญ:</strong> กระถางโหมดเครียดมีค่า Brix เพิ่มขึ้น 23% จากสัปดาห์ที่แล้ว
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
             <strong>คำแนะนำ:</strong> ขยายระยะเวลาโหมดเครียดอีก 2 วันสำหรับ 5 กระถางที่ใกล้เก็บเกี่ยว เพื่อความหวานสูงสุด
            </p>
          </div>
          <button className="mt-3 flex items-center gap-1 text-xs text-accent font-medium hover:underline">
            ดูรายงานฉบับเต็ม <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </section>

      {/* Quick Stats Grid */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">ภาพรวม</h2>
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            icon={<Leaf className="w-4 h-4" />}
            label="กระถางที่ใช้งาน"
            value={dashboardStats.activePots}
            colorClass="text-primary"
          />
          <StatCard
            icon={<Target className="w-4 h-4" />}
            label="พร้อมเก็บเกี่ยว"
            value={dashboardStats.harvestReady}
            colorClass="text-harvest"
          />
          <StatCard
            icon={<TrendingUp className="w-4 h-4" />}
            label="Brix เพิ่มเฉลี่ย"
            value={`+${dashboardStats.avgBrixGain}`}
            subValue="/วัน"
            trend="up"
            colorClass="text-accent"
          />
          <StatCard
            icon={<Zap className="w-4 h-4" />}
            label="การปรับอัตโนมัติ"
            value={dashboardStats.autoAdjustments}
            subValue="วันนี้"
            colorClass="text-accent"
          />
        </div>
      </section>

      {/* Status Distribution Pie Chart */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">การกระจายสถานะกระถาง</h2>
        <div className="premium-card p-4">
          <div className="flex items-center">
            <div className="w-32 h-32">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={35}
                    outerRadius={55}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {statusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-2 ml-4">
              {statusDistribution.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-foreground">{item.name}</span>
                  </div>
                  <span className="text-sm font-semibold text-foreground">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Brix Development Chart - บันทึกด้วย Refractometer */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">แนวโน้มค่า Brix (บันทึกมือ - 7 วัน)</h2>
        <div className="premium-card p-4">
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={brixTrendData}>
                <defs>
                  <linearGradient id="brixGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="day"
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                  domain={[8, 16]}
                />
                <Tooltip
                  contentStyle={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px hsla(var(--foreground), 0.08)'
                  }}
                  formatter={(value: number) => [`${value}°Bx`, 'Brix']}
                />
                <Area
                  type="monotone"
                  dataKey="brix"
                  stroke="hsl(var(--accent))"
                  strokeWidth={3}
                  fill="url(#brixGradient)"
                  dot={{ fill: 'hsl(var(--accent))', strokeWidth: 0, r: 4 }}
                  activeDot={{ r: 6, fill: 'hsl(var(--accent))' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Moisture Trend Chart */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">แนวโน้มความชื้น (24 ชม.)</h2>
        <div className="premium-card p-4">
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={moistureTrendData}>
                <defs>
                  <linearGradient id="moistureGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="time"
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px'
                  }}
                  formatter={(value: number) => [`${value}%`, 'Moisture']}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  fill="url(#moistureGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Harvest Forecast Bar Chart */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">พยากรณ์การเก็บเกี่ยว</h2>
        <div className="premium-card p-4">
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyHarvestData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="week"
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px'
                  }}
                />
                <Bar dataKey="harvested" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Harvested" />
                <Bar dataKey="predicted" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} name="Predicted" opacity={0.6} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-6 mt-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-sm bg-primary" />
              <span className="text-xs text-muted-foreground">เก็บเกี่ยวแล้ว</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-sm bg-accent opacity-60" />
              <span className="text-xs text-muted-foreground">คาดการณ์</span>
            </div>
          </div>
        </div>
      </section>

      {/* Environment Overview */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">สภาพแวดล้อม (วันนี้)</h2>
        <div className="premium-card p-4">
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={environmentData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="time"
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px'
                  }}
                />
                <Line type="monotone" dataKey="temp" stroke="hsl(var(--alert))" strokeWidth={2} name="อุณหภูมิ °C" dot={false} />
                <Line type="monotone" dataKey="humidity" stroke="hsl(var(--primary))" strokeWidth={2} name="ความชื้น %" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-6 mt-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-alert" />
              <span className="text-xs text-muted-foreground">อุณหภูมิ</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primary" />
              <span className="text-xs text-muted-foreground">ความชื้น</span>
            </div>
          </div>
        </div>
      </section>

      {/* Sensor Health */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">สถานะเซ็นเซอร์</h2>
        <div className="grid grid-cols-3 gap-3">
          <div className="premium-card p-3 text-center">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-2">
              <Wifi className="w-5 h-5 text-primary" />
            </div>
            <p className="text-xl font-bold text-primary">18</p>
            <p className="text-[10px] text-muted-foreground">ออนไลน์</p>
          </div>
          <div className="premium-card p-3 text-center">
            <div className="w-10 h-10 rounded-xl bg-alert/10 flex items-center justify-center mx-auto mb-2">
              <Battery className="w-5 h-5 text-alert" />
            </div>
            <p className="text-xl font-bold text-alert">4</p>
            <p className="text-[10px] text-muted-foreground">แบตต่ำ</p>
          </div>
          <div className="premium-card p-3 text-center">
            <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center mx-auto mb-2">
              <AlertTriangle className="w-5 h-5 text-muted-foreground" />
            </div>
            <p className="text-xl font-bold text-muted-foreground">2</p>
            <p className="text-[10px] text-muted-foreground">ออฟไลน์</p>
          </div>
        </div>
      </section>

      {/* Performance Metrics */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">ประสิทธิภาพ</h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="premium-card p-4">
            <div className="flex items-center gap-2 mb-2">
              <Droplets className="w-4 h-4 text-blue-500" />
              <span className="text-xs text-muted-foreground">น้ำที่ประหยัด</span>
            </div>
            <p className="text-2xl font-bold text-blue-500">{dashboardStats.waterSavedLiters}L</p>
            <p className="text-[10px] text-muted-foreground">สัปดาห์นี้</p>
          </div>
          <div className="premium-card p-4">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-accent" />
              <span className="text-xs text-muted-foreground">อัตราถึงเป้าหมาย</span>
            </div>
            <p className="text-2xl font-bold text-accent">{dashboardStats.targetHitRate}%</p>
            <p className="text-[10px] text-muted-foreground">เป้าหมาย Brix ที่บรรลุ</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AnalyticsScreen;
