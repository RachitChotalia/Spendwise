import { CardHeader, CardTitle } from '@/components/ui/card';
import { formatINR, formatINRCompact } from '@/lib/utils';
import { useDashboardSummary } from '@/hooks/useDashboard';
import { ArrowDownIcon, ArrowUpIcon, Wallet, IndianRupee, TrendingUp, PiggyBank } from 'lucide-react';

export default function KpiCards() {
  const { data, isLoading } = useDashboardSummary();

  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="halo-card p-6 animate-pulse">
            <div className="h-4 w-24 bg-[#E5E5E5] rounded mb-4"></div>
            <div className="h-8 w-32 bg-[#E5E5E5] rounded mb-2"></div>
            <div className="h-3 w-20 bg-[#E5E5E5] rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      <div className="halo-card p-6 flex flex-col justify-between bg-gradient-to-br from-white via-white to-[#F4F0FC] border-[#E6E0F8]">
        <div className="flex flex-row items-center justify-between space-y-0 pb-4">
          <h3 className="text-[14px] font-semibold text-[rgba(0,0,0,0.7)]">Total Balance</h3>
          <div className="h-8 w-8 rounded-full bg-[#EFEBF9] flex items-center justify-center">
            <Wallet className="h-4 w-4 text-[#5E52B2]" />
          </div>
        </div>
        <div>
          <div className="text-[28px] font-bold text-[#000000] font-mono tracking-tight" style={{ animation: 'countUp 0.5s ease-out forwards' }}>
            {formatINR(data?.totalBalance || 0)}
          </div>
          <p className="text-[13px] font-medium mt-2 flex items-center gap-1.5 text-[rgba(0,0,0,0.7)]">
            <span className="flex items-center text-[#00d97e] bg-[#00d97e]/10 px-1.5 py-0.5 rounded text-xs font-semibold">
              <ArrowUpIcon className="h-3 w-3 mr-0.5" />
              20.1%
            </span> 
            from last month
          </p>
        </div>
      </div>

      <div className="halo-card p-6 flex flex-col justify-between">
        <div className="flex flex-row items-center justify-between space-y-0 pb-4">
          <h3 className="text-[14px] font-semibold text-[rgba(0,0,0,0.7)]">Monthly Income</h3>
          <div className="h-8 w-8 rounded-full bg-[#F5F5F5] flex items-center justify-center">
            <IndianRupee className="h-4 w-4 text-[#00d97e]" />
          </div>
        </div>
        <div>
          <div className="text-[28px] font-bold text-[#000000] font-mono tracking-tight" style={{ animation: 'countUp 0.6s ease-out forwards' }}>
            {formatINRCompact(data?.monthlyIncome || 0)}
          </div>
          <p className="text-[13px] font-medium mt-2 flex items-center gap-1.5 text-[rgba(0,0,0,0.7)]">
            <span className="flex items-center text-[#00d97e] bg-[#00d97e]/10 px-1.5 py-0.5 rounded text-xs font-semibold">
              <ArrowUpIcon className="h-3 w-3 mr-0.5" />
              4.5%
            </span> 
            from last month
          </p>
        </div>
      </div>

      <div className="halo-card p-6 flex flex-col justify-between">
        <div className="flex flex-row items-center justify-between space-y-0 pb-4">
          <h3 className="text-[14px] font-semibold text-[rgba(0,0,0,0.7)]">Monthly Expenses</h3>
          <div className="h-8 w-8 rounded-full bg-[#F5F5F5] flex items-center justify-center">
            <TrendingUp className="h-4 w-4 text-[#df1b41]" />
          </div>
        </div>
        <div>
          <div className="text-[28px] font-bold text-[#000000] font-mono tracking-tight" style={{ animation: 'countUp 0.7s ease-out forwards' }}>
            {formatINRCompact(data?.monthlyExpense || 0)}
          </div>
          <p className="text-[13px] font-medium mt-2 flex items-center gap-1.5 text-[rgba(0,0,0,0.7)]">
            <span className="flex items-center text-[#00d97e] bg-[#00d97e]/10 px-1.5 py-0.5 rounded text-xs font-semibold">
              <ArrowDownIcon className="h-3 w-3 mr-0.5" />
              2.4%
            </span> 
            from last month
          </p>
        </div>
      </div>

      <div className="halo-card p-6 flex flex-col justify-between">
        <div className="flex flex-row items-center justify-between space-y-0 pb-4">
          <h3 className="text-[14px] font-semibold text-[rgba(0,0,0,0.7)]">Savings Rate</h3>
          <div className="h-8 w-8 rounded-full bg-[#EFEBF9] flex items-center justify-center">
            <PiggyBank className="h-4 w-4 text-[#5E52B2]" />
          </div>
        </div>
        <div>
          <div className="text-[28px] font-bold text-[#000000] font-mono tracking-tight" style={{ animation: 'countUp 0.8s ease-out forwards' }}>
            {data?.savingsRate || 0}%
          </div>
          <div className="w-full bg-[#EFEBF9] rounded-full h-1.5 mt-3 overflow-hidden">
            <div 
              className="bg-[#5E52B2] h-full rounded-full" 
              style={{ width: `${data?.savingsRate || 0}%`, transition: 'width 1s ease-out' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
