import TransactionTable from './TransactionTable';
import AddTransactionDialog from './AddTransactionDialog';
import { useTransactions } from '@/hooks/useTransactions';
import { useUiStore } from '@/stores/uiStore';

export default function TransactionsPage() {
  const { transactionFilters } = useUiStore();
  const { data, isLoading } = useTransactions(transactionFilters);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] font-bold text-[#000000]">Payments</h1>
          <p className="text-[15px] text-[rgba(0,0,0,0.7)]">
            Manage and view your entire transaction history.
          </p>
        </div>
        <AddTransactionDialog />
      </div>

      <div className="halo-card p-0 overflow-hidden border border-[#E5E5E5]">
        <div className="px-6 py-5 border-b border-[#E5E5E5] bg-white">
          <h2 className="text-[16px] font-bold text-[#000000]">Recent Payments</h2>
          <p className="text-[14px] text-[rgba(0,0,0,0.7)]">
            All successful transactions for the selected period.
          </p>
        </div>
        <div className="bg-white">
          {isLoading ? (
            <div className="space-y-4 p-6">
              <div className="h-10 w-full max-w-sm bg-[#F5F5F5] animate-pulse rounded-md" />
              <div className="h-[400px] w-full bg-[#F5F5F5] animate-pulse rounded-md" />
            </div>
          ) : (
            <TransactionTable data={data?.content || []} />
          )}
        </div>
      </div>
    </div>
  );
}
