import { useState } from 'react';
import { ChevronLeft, Calculator, TrendingUp, DollarSign, Leaf, Package, BarChart3 } from 'lucide-react';
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line, Legend } from 'recharts';

interface CostCalculatorScreenProps {
  onBack?: () => void;
}

const CostCalculatorScreen = ({ onBack }: CostCalculatorScreenProps) => {
  // Basic Settings
  const [plotSize, setPlotSize] = useState(100);
  const [plantType, setPlantType] = useState('melon');
  const [duration, setDuration] = useState(90);

  // Custom Costs (per rai)
  const [fertilizerCostPerRai, setFertilizerCostPerRai] = useState(150);
  const [waterCostPerMonth, setWaterCostPerMonth] = useState(80);
  const [laborCostPerRai, setLaborCostPerRai] = useState(200);
  const [seedCostPerRai, setSeedCostPerRai] = useState(120);
  const [equipmentCost, setEquipmentCost] = useState(5000);
  const [otherCost, setOtherCost] = useState(0);

  // Custom Revenue
  const [yieldPerRai, setYieldPerRai] = useState(2500);
  const [customPricePerKg, setCustomPricePerKg] = useState(45);

  // Calculated values
  const fertilizerCost = plotSize * fertilizerCostPerRai;
  const waterCost = plotSize * waterCostPerMonth * (duration / 30);
  const laborCost = plotSize * laborCostPerRai;
  const seedCost = plotSize * seedCostPerRai;
  const totalCost = fertilizerCost + waterCost + laborCost + seedCost + equipmentCost + otherCost;

  const estimatedYield = plotSize * yieldPerRai;
  const grossRevenue = estimatedYield * customPricePerKg;
  const netProfit = grossRevenue - totalCost;
  const roi = totalCost > 0 ? ((netProfit / totalCost) * 100).toFixed(1) : '0';

  const costBreakdown = [
    { name: 'ปุ๋ย', value: fertilizerCost, color: 'hsl(var(--primary))' },
    { name: 'น้ำ', value: waterCost, color: 'hsl(var(--accent))' },
    { name: 'แรงงาน', value: laborCost, color: 'hsl(var(--harvest))' },
    { name: 'เมล็ดพันธุ์', value: seedCost, color: 'hsl(var(--alert))' },
    { name: 'อุปกรณ์', value: equipmentCost, color: 'hsl(145, 80%, 40%)' },
    { name: 'อื่นๆ', value: otherCost, color: 'hsl(270, 60%, 50%)' },
  ].filter(item => item.value > 0);

  // 6-month projection
  const monthlyProfit = [];
  const monthCount = Math.ceil(duration / 30) + 2; // Add 2 months for harvest
  for (let i = 1; i <= 6; i++) {
    const isCostPhase = i <= Math.ceil(duration / 30);
    const isHarvestPhase = i > Math.ceil(duration / 30);

    monthlyProfit.push({
      month: `เดือน ${i}`,
      cost: isCostPhase ? totalCost / Math.ceil(duration / 30) : 0,
      revenue: isHarvestPhase ? grossRevenue / 2 : 0,
      profit: isHarvestPhase ? (grossRevenue / 2) - (isCostPhase ? totalCost / Math.ceil(duration / 30) : 0) : -(totalCost / Math.ceil(duration / 30)),
    });
  }

  // ROI comparison data
  const roiComparison = [
    { cycle: 'รอบ 1', roi: parseFloat(roi) || 0, cost: totalCost, profit: netProfit },
    { cycle: 'รอบ 2', roi: (parseFloat(roi) || 0) * 1.15, cost: totalCost * 0.85, profit: netProfit * 1.2 },
    { cycle: 'รอบ 3', roi: (parseFloat(roi) || 0) * 1.25, cost: totalCost * 0.75, profit: netProfit * 1.35 },
    { cycle: 'รอบ 4', roi: (parseFloat(roi) || 0) * 1.3, cost: totalCost * 0.7, profit: netProfit * 1.45 },
  ];

  const plantOptions = [
    { id: 'melon', emoji: 'melon', name: 'เมลอน', defaultPrice: 45, defaultYield: 2500 },
    { id: 'tomato', emoji: 'tomato', name: 'มะเขือเทศ', defaultPrice: 35, defaultYield: 3000 },
    { id: 'strawberry', emoji: 'strawberry', name: 'สตรอเบอร์รี่', defaultPrice: 120, defaultYield: 800 },
    { id: 'watermelon', emoji: 'watermelon', name: 'แตงโม', defaultPrice: 15, defaultYield: 4000 },
    { id: 'grape', emoji: 'grape', name: 'องุ่น', defaultPrice: 80, defaultYield: 1500 },
    { id: 'pepper', emoji: 'pepper', name: 'พริก', defaultPrice: 50, defaultYield: 2000 },
    { id: 'cucumber', emoji: 'cucumber', name: 'แตงกวา', defaultPrice: 20, defaultYield: 3500 },
    { id: 'lettuce', emoji: '', name: 'ผักสลัด', defaultPrice: 60, defaultYield: 1200 },
  ];

  const handlePlantChange = (id: string) => {
    setPlantType(id);
    const plant = plantOptions.find(p => p.id === id);
    if (plant) {
      setCustomPricePerKg(plant.defaultPrice);
      setYieldPerRai(plant.defaultYield);
    }
  };

  return (
    <div className="flex flex-col min-h-screen pb-24">
      {/* Header */}
      <header className="px-5 py-4">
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
            <h1 className="text-xl font-bold text-foreground">คำนวณต้นทุน-กำไร</h1>
            <p className="text-sm text-muted-foreground">ปรับตัวเลขได้ตามต้องการ</p>
          </div>
        </div>
      </header>

      {/* Basic Input Section */}
      <section className="px-5 py-3">
        <div className="premium-card p-4 space-y-4">
          <h2 className="font-semibold text-foreground flex items-center gap-2">
            <Calculator className="w-4 h-4 text-primary" />
            ข้อมูลพื้นฐาน
          </h2>

          {/* Plot Size */}
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">ขนาดพื้นที่ (ไร่)</label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="1"
                max="1000"
                value={plotSize}
                onChange={(e) => setPlotSize(Number(e.target.value))}
                className="flex-1"
              />
              <input
                type="number"
                value={plotSize}
                onChange={(e) => setPlotSize(Number(e.target.value))}
                className="w-20 px-2 py-1 rounded-lg bg-muted border border-border text-center text-sm"
              />
            </div>
          </div>

          {/* Plant Type */}
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">ประเภทพืช</label>
            <div className="grid grid-cols-4 gap-2">
              {plantOptions.map((plant) => (
                <button
                  key={plant.id}
                  onClick={() => handlePlantChange(plant.id)}
                  className={`p-2 rounded-xl border-2 transition-all ${
                    plantType === plant.id
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-card hover:border-primary/50'
                  }`}
                >
                  <span className="text-xl block">{plant.emoji}</span>
                  <span className="text-[10px] text-muted-foreground">{plant.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">ระยะเวลาปลูก (วัน)</label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="30"
                max="365"
                step="15"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="flex-1"
              />
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-20 px-2 py-1 rounded-lg bg-muted border border-border text-center text-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Custom Costs */}
      <section className="px-5 py-3">
        <div className="premium-card p-4 space-y-4">
          <h2 className="font-semibold text-foreground flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-alert" />
            กำหนดต้นทุนเอง (บาท/ไร่)
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">ค่าปุ๋ย</label>
              <input
                type="number"
                value={fertilizerCostPerRai}
                onChange={(e) => setFertilizerCostPerRai(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">ค่าน้ำ/เดือน</label>
              <input
                type="number"
                value={waterCostPerMonth}
                onChange={(e) => setWaterCostPerMonth(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">ค่าแรงงาน</label>
              <input
                type="number"
                value={laborCostPerRai}
                onChange={(e) => setLaborCostPerRai(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">ค่าเมล็ดพันธุ์</label>
              <input
                type="number"
                value={seedCostPerRai}
                onChange={(e) => setSeedCostPerRai(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">ค่าอุปกรณ์ (รวม)</label>
              <input
                type="number"
                value={equipmentCost}
                onChange={(e) => setEquipmentCost(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">ค่าใช้จ่ายอื่นๆ</label>
              <input
                type="number"
                value={otherCost}
                onChange={(e) => setOtherCost(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Revenue Settings */}
      <section className="px-5 py-3">
        <div className="premium-card p-4 space-y-4">
          <h2 className="font-semibold text-foreground flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            คาดการณ์รายได้
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">ผลผลิต (kg/ไร่)</label>
              <input
                type="number"
                value={yieldPerRai}
                onChange={(e) => setYieldPerRai(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">ราคาขาย (บาท/kg)</label>
              <input
                type="number"
                value={customPricePerKg}
                onChange={(e) => setCustomPricePerKg(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Results Summary */}
      <section className="px-5 py-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="premium-card p-4 text-center bg-gradient-to-br from-alert/10 to-alert/5">
            <DollarSign className="w-6 h-6 text-alert mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">ต้นทุนรวม</p>
            <p className="text-xl font-bold text-alert">฿{totalCost.toLocaleString()}</p>
          </div>
          <div className="premium-card p-4 text-center bg-gradient-to-br from-primary/10 to-primary/5">
            <TrendingUp className="w-6 h-6 text-primary mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">รายได้คาดการณ์</p>
            <p className="text-xl font-bold text-primary">฿{grossRevenue.toLocaleString()}</p>
          </div>
          <div className="premium-card p-4 text-center bg-gradient-to-br from-harvest/10 to-harvest/5">
            <Package className="w-6 h-6 text-harvest mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">ผลผลิตคาดการณ์</p>
            <p className="text-xl font-bold text-harvest">{estimatedYield.toLocaleString()} kg</p>
          </div>
          <div className={`premium-card p-4 text-center ${netProfit >= 0 ? 'bg-gradient-to-br from-primary/10 to-accent/5' : 'bg-gradient-to-br from-destructive/10 to-destructive/5'}`}>
            <BarChart3 className={`w-6 h-6 mx-auto mb-2 ${netProfit >= 0 ? 'text-primary' : 'text-destructive'}`} />
            <p className="text-xs text-muted-foreground">กำไรสุทธิ</p>
            <p className={`text-xl font-bold ${netProfit >= 0 ? 'text-primary' : 'text-destructive'}`}>
              ฿{netProfit.toLocaleString()}
            </p>
            <p className="text-xs text-accent font-medium">ROI: {roi}%</p>
          </div>
        </div>
      </section>

      {/* Cost Breakdown Pie Chart */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">สัดส่วนต้นทุน</h2>
        <div className="premium-card p-4">
          <div className="flex items-center">
            <div className="w-32 h-32">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPie>
                  <Pie
                    data={costBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={35}
                    outerRadius={55}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {costBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </RechartsPie>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-1.5 ml-4">
              {costBreakdown.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs text-foreground">{item.name}</span>
                  </div>
                  <span className="text-xs font-semibold text-foreground">฿{item.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ROI Comparison by Cycle */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">เปรียบเทียบ ROI ต่อรอบปลูก</h2>
        <div className="premium-card p-4">
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roiComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="cycle"
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip
                  contentStyle={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px'
                  }}
                  formatter={(value: number, name: string) => {
                    if (name === 'roi') return [`${value.toFixed(1)}%`, 'ROI'];
                    return [`฿${value.toLocaleString()}`, name === 'cost' ? 'ต้นทุน' : 'กำไร'];
                  }}
                />
                <Bar dataKey="roi" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="roi" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-2">
            * ROI มักเพิ่มขึ้นในรอบถัดไปเนื่องจากต้นทุนอุปกรณ์ลดลง
          </p>
        </div>
      </section>

      {/* 6-Month Projection */}
      <section className="px-5 py-3">
        <h2 className="section-title mb-3">คาดการณ์ 6 เดือน</h2>
        <div className="premium-card p-4">
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyProfit}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                  tickFormatter={(value) => `฿${(value / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px'
                  }}
                  formatter={(value: number) => `฿${value.toLocaleString()}`}
                />
                <Legend />
                <Line type="monotone" dataKey="cost" stroke="hsl(var(--alert))" strokeWidth={2} name="ต้นทุน" dot={{ r: 3 }} />
                <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} name="รายได้" dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Tips */}
      <section className="px-5 py-3">
        <div className="premium-card p-4 bg-accent/5 border border-accent/20">
          <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
            <Leaf className="w-4 h-4 text-accent" />
            คำแนะนำลดต้นทุน
          </h3>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>• ใช้ระบบน้ำหยดช่วยประหยัดน้ำ 40%</li>
            <li>• เลือกปุ๋ยอินทรีย์ลดต้นทุนระยะยาว</li>
            <li>• ปลูกพืชตามฤดูกาลลดความเสี่ยง</li>
            <li>• วางแผนรอบให้น้ำและปุ๋ยล่วงหน้าเป็นตาราง</li>
          </ul>
        </div>
      </section>
    </div>
  );
};

export default CostCalculatorScreen;