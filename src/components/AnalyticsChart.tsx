import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

interface DataPoint {
  time: string;
  moisture: number;
  event?: string;
}

interface AnalyticsChartProps {
  data: DataPoint[];
  threshold?: number;
}

const AnalyticsChart = ({ data, threshold = 35 }: AnalyticsChartProps) => {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      return (
        <div className="glass-card p-3 text-xs">
          <p className="font-medium text-foreground">{label}</p>
          <p className="text-primary font-mono">Moisture: {payload[0].value}%</p>
          {dataPoint.event && (
            <p className="text-alert mt-1">{dataPoint.event}</p>
          )}
        </div>
      );
    }
    return null;
  };

  const CustomDot = (props: any) => {
    const { cx, cy, payload } = props;
    if (payload.event) {
      return (
        <g>
          <circle cx={cx} cy={cy} r={6} fill="hsl(var(--alert))" />
          <circle cx={cx} cy={cy} r={3} fill="hsl(var(--background))" />
        </g>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-64 opacity-0 animate-fade-in" style={{ animationDelay: '200ms' }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsla(0, 0%, 100%, 0.1)" />
          <XAxis
            dataKey="time"
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
            axisLine={{ stroke: 'hsla(0, 0%, 100%, 0.2)' }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
            axisLine={{ stroke: 'hsla(0, 0%, 100%, 0.2)' }}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />

          {/* Threshold Line */}
          <ReferenceLine
            y={threshold}
            stroke="hsl(var(--alert))"
            strokeDasharray="5 5"
            label={{
              value: `Target ${threshold}%`,
              position: 'right',
              fill: 'hsl(var(--alert))',
              fontSize: 10
            }}
          />

          {/* Moisture Line */}
          <Line
            type="monotone"
            dataKey="moisture"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            dot={<CustomDot />}
            activeDot={{
              r: 6,
              fill: 'hsl(var(--primary))',
              stroke: 'hsl(var(--background))',
              strokeWidth: 2
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AnalyticsChart;
