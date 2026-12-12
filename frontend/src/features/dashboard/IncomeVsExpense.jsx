import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { formatINRCompact } from '@/lib/utils';
import { useSpendingTrend } from '@/hooks/useDashboard';

export default function IncomeVsExpense() {
  const { data, isLoading } = useSpendingTrend();

  const chartConfig = {
    income: {
      label: 'Income',
      color: '#00d97e', // Stripe Success Green
    },
    expense: {
      label: 'Expense',
      color: '#2B2644',
    },
  };

  return (
    <div className="col-span-1 lg:col-span-2 halo-card p-6">
      <div className="mb-6">
        <h2 className="text-[16px] font-bold text-[#000000]">Cash Flow</h2>
        <p className="text-[14px] text-[rgba(0,0,0,0.7)]">Income vs Expenses (last 6 months)</p>
      </div>
      <div>
        {isLoading ? (
          <div className="h-[250px] w-full bg-[#F5F5F5] animate-pulse rounded-md" />
        ) : (
          <div className="h-[250px] w-full">
            <ChartContainer config={chartConfig} className="h-full w-full">
              <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E5E5" />
                <XAxis 
                  dataKey="month" 
                  stroke="rgba(0,0,0,0.7)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  dy={10}
                />
                <YAxis 
                  stroke="rgba(0,0,0,0.7)"
                  fontSize={12}
                  fontFamily="var(--font-mono)"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => formatINRCompact(value)}
                  width={50}
                />
                <ChartTooltip 
                  cursor={{ fill: '#F5F5F5' }}
                  content={<ChartTooltipContent formatter={(value) => formatINRCompact(value)} />} 
                />
                <Bar dataKey="income" fill="#00d97e" radius={[4, 4, 0, 0]} barSize={20} animationDuration={1000} />
                <Bar dataKey="expense" fill="#2B2644" radius={[4, 4, 0, 0]} barSize={20} animationDuration={1000} />
              </BarChart>
            </ChartContainer>
          </div>
        )}
      </div>
    </div>
  );
}
