import { Link } from 'react-router-dom';
import KpiCards from './KpiCards';
import SpendingTrendChart from './SpendingTrendChart';
import CategoryBreakdown from './CategoryBreakdown';
import IncomeVsExpense from './IncomeVsExpense';
import { useBudgets } from '@/hooks/useBudgets';
import { useAccountBalances } from '@/hooks/useAccounts';
import { formatINR } from '@/lib/utils';
import { ArrowRight, Target, Landmark } from 'lucide-react';

export default function DashboardPage() {
  const now = new Date();
  const { data: budgets = [] } = useBudgets(now.getFullYear(), now.getMonth() + 1);
  const { data: balances = [] } = useAccountBalances();

  const totalAssets = balances
    .filter((b) => b.accountType === 'ASSET')
    .reduce((sum, a) => sum + Number(a.balance || 0), 0);
  const totalLiabilities = balances
    .filter((b) => b.accountType === 'LIABILITY')
    .reduce((sum, a) => sum + Math.max(0, -Number(a.balance || 0)), 0);
  const netWorth = totalAssets - totalLiabilities;
  const topAccounts = balances.filter((b) => b.accountType === 'ASSET' || b.accountType === 'LIABILITY').slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 mb-6">
        <h1 className="text-[28px] font-bold text-[#000000]">Dashboard</h1>
        <p className="text-[15px] text-[rgba(0,0,0,0.7)]">
          Overview of your financial activity, net worth, and budget burn.
        </p>
      </div>

      <KpiCards />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <SpendingTrendChart />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <CategoryBreakdown />
        <IncomeVsExpense />
      </div>

      {/* USP Snapshots: Net Worth & Smart Budgets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="halo-card p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-full bg-[#EFEBF9] flex items-center justify-center">
                <Landmark className="h-4 w-4 text-[#5E52B2]" />
              </div>
              <div>
                <h2 className="text-[16px] font-bold text-black">Wealth & Accounts</h2>
                <p className="text-[13px] text-black/60">Verified Net Worth: {formatINR(netWorth)}</p>
              </div>
            </div>
            <Link
              to="/wealth"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5E52B2] hover:opacity-75 transition-opacity"
            >
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {topAccounts.map((acc) => {
              const displayBal =
                acc.accountType === 'LIABILITY'
                  ? Math.max(0, -Number(acc.balance || 0))
                  : Number(acc.balance || 0);
              return (
                <div key={acc.accountId} className="rounded-xl bg-[#F7F5FC] border border-[#EAE4FA] p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-black/50">
                    {acc.accountType}
                  </p>
                  <p className="text-sm font-medium text-black truncate mt-0.5">{acc.accountName}</p>
                  <p className="text-base font-bold font-mono text-black mt-1">
                    {formatINR(displayBal)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="halo-card p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-full bg-[#EFEBF9] flex items-center justify-center">
                <Target className="h-4 w-4 text-[#5E52B2]" />
              </div>
              <div>
                <h2 className="text-[16px] font-bold text-black">Smart Budgets</h2>
                <p className="text-[13px] text-black/60">Monthly burn & overrun watch</p>
              </div>
            </div>
            <Link
              to="/budgets"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5E52B2] hover:opacity-75 transition-opacity"
            >
              Configure <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {budgets.length === 0 ? (
            <div className="rounded-xl bg-[#F7F5FC] border border-[#EAE4FA] p-6 text-center">
              <p className="text-sm font-medium text-black">No monthly budgets set yet</p>
              <p className="text-xs text-black/60 mt-1">
                Create category limits to track daily burn and trigger alerts.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {budgets.slice(0, 3).map((b) => {
                const color =
                  b.status === 'EXCEEDED'
                    ? '#df1b41'
                    : b.status === 'WARNING'
                    ? '#f59e0b'
                    : '#5E52B2';
                return (
                  <div key={b.id} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-black">{b.categoryName}</span>
                      <span className="font-mono text-black/70">
                        {b.formattedSpent} / {b.formattedLimit} ({b.percentUsed}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#EFEBF9] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, b.percentUsed)}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
