import KpiCards from './KpiCards';
import SpendingTrendChart from './SpendingTrendChart';
import CategoryBreakdown from './CategoryBreakdown';
import IncomeVsExpense from './IncomeVsExpense';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 mb-6">
        <h1 className="text-[28px] font-bold text-[#000000]">Dashboard</h1>
        <p className="text-[15px] text-[rgba(0,0,0,0.7)]">
          Overview of your financial activity.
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
    </div>
  );
}
