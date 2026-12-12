import { useState } from 'react';
import TransactionTable from './TransactionTable';
import AddTransactionDialog from './AddTransactionDialog';
import { useTransactions } from '@/hooks/useTransactions';
import { useCategories } from '@/hooks/useCategories';
import { useUiStore } from '@/stores/uiStore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Download, History } from 'lucide-react';
import { toast } from 'sonner';

export default function TransactionsPage() {
  const { transactionFilters, setTransactionFilters } = useUiStore();
  const [includeReversed, setIncludeReversed] = useState(false);
  const { data: categories } = useCategories();
  const { data, isLoading } = useTransactions({
    ...transactionFilters,
    size: 100,
    includeReversed,
  });

  const handleExportCsv = () => {
    const rows = data?.content || [];
    if (!rows.length) {
      toast.error('No transactions to export');
      return;
    }

    const header = ['Date', 'Description', 'Type', 'Account', 'Category', 'Amount (INR)', 'Status'];
    const csvRows = [
      header.join(','),
      ...rows.map((tx) => {
        const status = tx.reversed ? 'Reversed' : tx.reversal ? 'Contra-Entry' : 'Active';
        const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
        return [
          escape(tx.entryDate),
          escape(tx.description),
          escape(tx.type),
          escape(tx.accountLabel),
          escape(tx.category?.name),
          tx.amount,
          escape(status),
        ].join(',');
      }),
    ];

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `spendwise-ledger-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${rows.length} ledger entries`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] font-bold text-[#000000]">Payments</h1>
          <p className="text-[15px] text-[rgba(0,0,0,0.7)]">
            Manage, inspect, reverse, and export your double-entry transaction history.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={handleExportCsv}
            className="rounded-full h-10 px-4 border-[#E5E5E5] bg-white text-black hover:bg-[#F5F5F5]"
          >
            <Download className="h-4 w-4 mr-1.5" /> Export CSV
          </Button>
          <AddTransactionDialog />
        </div>
      </div>

      {/* Filter Bar */}
      <div className="halo-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'EXPENSE', 'INCOME', 'TRANSFER'].map((t) => (
            <button
              key={t}
              onClick={() => setTransactionFilters({ type: t })}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                transactionFilters.type === t
                  ? 'bg-[#2B2644] text-white'
                  : 'bg-[#F7F5FC] text-black/70 hover:text-[#2B2644] hover:bg-[#EFEBF9]'
              }`}
            >
              {t === 'ALL' ? 'All' : t.charAt(0) + t.slice(1).toLowerCase()}
            </button>
          ))}

          <Select
            value={transactionFilters.categoryId || 'ALL'}
            onValueChange={(val) => setTransactionFilters({ categoryId: val })}
          >
            <SelectTrigger className="h-8 w-[180px] rounded-full border-[#E5E5E5] bg-white text-xs text-black">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Categories</SelectItem>
              {(categories || []).map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <button
          type="button"
          onClick={() => setIncludeReversed((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
            includeReversed
              ? 'bg-[#2B2644] text-white border-[#2B2644]'
              : 'bg-white text-black/70 border-[#E5E5E5] hover:text-black'
          }`}
        >
          <History className="h-3.5 w-3.5" />
          {includeReversed ? 'Showing Audit Trail' : 'Show Reversed Entries'}
        </button>
      </div>

      <div className="halo-card p-0 overflow-hidden border border-[#E5E5E5]">
        <div className="px-6 py-5 border-b border-[#E5E5E5] bg-white flex items-center justify-between">
          <div>
            <h2 className="text-[16px] font-bold text-[#000000]">Ledger Entries</h2>
            <p className="text-[14px] text-[rgba(0,0,0,0.7)]">
              Click the scale icon on any row to verify its zero-sum double-entry postings.
            </p>
          </div>
          <span className="text-xs font-mono text-black/60">
            {data?.content?.length || 0} entries
          </span>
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
