import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Cell, Pie, PieChart, Legend } from 'recharts';
import { useCategoryBreakdown } from '@/hooks/useDashboard';
import { formatINRCompact } from '@/lib/utils';

export default function CategoryBreakdown() {
  const { data, isLoading } = useCategoryBreakdown();

  const stripeColors = ['#2B2644', '#7C6FE0', '#B9AEF7', '#00d97e', '#111111'];
  
  const chartData = data?.map((item, index) => ({
    ...item,
    fill: stripeColors[index % stripeColors.length]
  })) || [];

  const chartConfig = chartData.reduce((acc, curr) => {
    acc[curr.name] = {
      label: curr.name,
      color: curr.fill,
    };
    return acc;
  }, {});

  return (
    <div className="col-span-1 lg:col-span-2 halo-card p-6">
      <div className="mb-2">
        <h2 className="text-[16px] font-bold text-[#000000]">Category Breakdown</h2>
        <p className="text-[14px] text-[rgba(0,0,0,0.7)]">Where your money goes this month</p>
      </div>
      <div>
        {isLoading ? (
          <div className="h-[250px] w-full bg-[#F5F5F5] animate-pulse rounded-md" />
        ) : (
          <div className="h-[250px] w-full flex items-center justify-center">
            <ChartContainer config={chartConfig} className="h-full w-full">
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent formatter={(value) => formatINRCompact(value)} />}
                />
                <Pie
                  data={chartData}
                  dataKey="amount"
                  nameKey="name"
                  innerRadius={70}
                  outerRadius={95}
                  strokeWidth={2}
                  stroke="#ffffff"
                  paddingAngle={2}
                  animationDuration={1000}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Legend 
                  layout="horizontal" 
                  verticalAlign="bottom" 
                  align="center"
                  iconType="circle"
                  wrapperStyle={{ fontSize: '12px', color: 'rgba(0,0,0,0.7)', paddingTop: '15px' }}
                />
              </PieChart>
            </ChartContainer>
          </div>
        )}
      </div>
    </div>
  );
}
