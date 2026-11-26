import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { useSpendingTrend } from '@/hooks/useDashboard';
import { formatINRCompact } from '@/lib/utils';

export default function SpendingTrendChart() {
  const { data, isLoading } = useSpendingTrend();

  const chartConfig = {
    amount: {
      label: 'Spending',
      color: '#000000', // Stripe Blurple
    },
  };

  return (
    <div className="col-span-1 lg:col-span-4 halo-card p-6">
      <div className="mb-6">
        <h2 className="text-[16px] font-bold text-[#000000]">Spending Trend</h2>
        <p className="text-[14px] text-[rgba(0,0,0,0.7)]">Your monthly expenses over the last 6 months</p>
      </div>
      <div className="pb-2">
        {isLoading ? (
          <div className="h-[300px] w-full bg-[#F5F5F5] animate-pulse rounded-md" />
        ) : (
          <div className="h-[300px] w-full">
            <ChartContainer config={chartConfig} className="h-full w-full">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#000000" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#000000" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E5E5" />
                <XAxis 
                  dataKey="month" 
                  stroke="rgba(0,0,0,0.7)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  padding={{ left: 10, right: 10 }}
                  dy={10}
                />
                <YAxis 
                  stroke="rgba(0,0,0,0.7)"
                  fontSize={12}
                  fontFamily="var(--font-mono)"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => formatINRCompact(value)}
                  width={60}
                  dx={-10}
                />
                <ChartTooltip 
                  content={<ChartTooltipContent 
                    formatter={(value) => formatINRCompact(value)}
                  />} 
                  cursor={{ stroke: '#E5E5E5', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#000000"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorAmount)"
                  animationDuration={1000}
                />
              </AreaChart>
            </ChartContainer>
          </div>
        )}
      </div>
    </div>
  );
}
