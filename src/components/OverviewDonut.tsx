import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface DonutData {
  name: string;
  value: number;
  color: string;
}

interface OverviewDonutProps {
  data: DonutData[];
  title?: string;
}

const OverviewDonut = ({ data, title = "ภาพรวมสถานะต้นไม้" }: OverviewDonutProps) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <section className="px-5 py-3">
      <h2 className="section-title mb-3">{title}</h2>
      <div className="premium-card p-5">
        <div className="flex items-center gap-6">
          {/* Donut Chart */}
          <div className="relative w-32 h-32 flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={35}
                  outerRadius={55}
                  paddingAngle={3}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
              <span className="text-2xl font-bold text-foreground">{total}</span>
              <span className="text-[10px] text-muted-foreground">กระถางทั้งหมด</span>
            </div>
          </div>

          {/* Legend */}
          <div className="flex-1 space-y-3">
            {data.map((item, index) => (
              <div
                key={item.name}
                className="flex items-center gap-3 opacity-0 animate-fade-in"
                style={{ animationDelay: `${index * 100 + 200}ms` }}
              >
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{item.name}</p>
                </div>
                <span className="text-sm font-semibold text-foreground">
                  {Math.round((item.value / total) * 100)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default OverviewDonut;
