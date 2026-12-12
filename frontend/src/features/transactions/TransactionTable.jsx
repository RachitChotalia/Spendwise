import { useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatINR, formatDateShort } from '@/lib/utils';
import { useDeleteTransaction } from '@/hooks/useTransactions';
import { toast } from 'sonner';
import { ArrowUpDown, Search, Trash2, Scale, CheckCircle2 } from 'lucide-react';

export default function TransactionTable({ data }) {
  const [sorting, setSorting] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [inspectTx, setInspectTx] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const deleteTx = useDeleteTransaction();

  const handleConfirmReverse = async () => {
    if (!deleteTarget) return;
    try {
      await deleteTx.mutateAsync({ id: deleteTarget.id, reason: 'Removed from Payments' });
      toast.success('Transaction reversed via contra-entry');
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove transaction');
    }
  };

  const columns = [
    {
      accessorKey: 'entryDate',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="-ml-4 h-8 text-[12px] font-semibold uppercase tracking-wider text-[rgba(0,0,0,0.7)] hover:bg-[#F5F5F5]"
        >
          Date
          <ArrowUpDown className="ml-1 h-3 w-3" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="text-[14px] text-[#000000] whitespace-nowrap">
          {formatDateShort(row.getValue('entryDate'))}
        </div>
      ),
    },
    {
      accessorKey: 'description',
      header: () => (
        <div className="text-[12px] font-semibold uppercase tracking-wider text-[rgba(0,0,0,0.7)]">
          Description
        </div>
      ),
      cell: ({ row }) => {
        const tx = row.original;
        return (
          <div className="flex items-center gap-2 max-w-[260px]">
            <span
              className={`truncate text-[14px] font-medium ${
                tx.reversed || tx.reversal ? 'line-through text-black/50' : 'text-[#000000]'
              }`}
            >
              {row.getValue('description')}
            </span>
            {tx.reversed && (
              <span className="shrink-0 text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-[#df1b41]/10 text-[#df1b41]">
                Reversed
              </span>
            )}
            {tx.reversal && (
              <span className="shrink-0 text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-black/10 text-black/70">
                Contra
              </span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: 'accountLabel',
      header: () => (
        <div className="text-[12px] font-semibold uppercase tracking-wider text-[rgba(0,0,0,0.7)]">
          Account
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-[13px] text-black/70 whitespace-nowrap">
          {row.getValue('accountLabel') || 'Cash'}
        </div>
      ),
    },
    {
      accessorKey: 'category',
      header: () => (
        <div className="text-[12px] font-semibold uppercase tracking-wider text-[rgba(0,0,0,0.7)]">
          Category
        </div>
      ),
      cell: ({ row }) => {
        const category = row.getValue('category');
        return (
          <span
            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-semibold"
            style={{ backgroundColor: `${category.color}15`, color: category.color }}
          >
            {category.name}
          </span>
        );
      },
    },
    {
      accessorKey: 'amount',
      header: ({ column }) => (
        <div className="text-right">
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="-mr-4 h-8 text-[12px] font-semibold uppercase tracking-wider text-[rgba(0,0,0,0.7)] hover:bg-[#F5F5F5]"
          >
            Amount
            <ArrowUpDown className="ml-1 h-3 w-3" />
          </Button>
        </div>
      ),
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue('amount'));
        const type = row.original.type;
        const formatted = formatINR(amount);
        const isIncome = type === 'INCOME';
        const isTransfer = type === 'TRANSFER';
        const isVoided = row.original.reversed || row.original.reversal;

        return (
          <div
            className={`text-right font-mono text-[14px] font-semibold whitespace-nowrap ${
              isVoided
                ? 'line-through text-black/40'
                : isIncome
                ? 'text-[#00d97e]'
                : isTransfer
                ? 'text-[#2B2644]'
                : 'text-[#000000]'
            }`}
          >
            {isIncome ? '+' : isTransfer ? '⇄ ' : ''}
            {formatted}
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: () => (
        <div className="text-right text-[12px] font-semibold uppercase tracking-wider text-[rgba(0,0,0,0.7)]">
          Ledger
        </div>
      ),
      cell: ({ row }) => {
        const tx = row.original;
        const canRemove = !tx.reversed && !tx.reversal;
        return (
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="ghost"
              size="icon"
              title="Inspect double-entry ledger lines"
              onClick={() => setInspectTx(tx)}
              className="h-8 w-8 rounded-full text-black/60 hover:text-black hover:bg-[#F5F5F5]"
            >
              <Scale className="h-4 w-4" />
            </Button>
            {canRemove && (
              <Button
                variant="ghost"
                size="icon"
                title="Remove transaction (post reversal)"
                onClick={() => setDeleteTarget(tx)}
                className="h-8 w-8 rounded-full text-black/60 hover:text-[#df1b41] hover:bg-[#df1b41]/10"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    state: { sorting, globalFilter },
  });

  const inspectSum = (inspectTx?.lines || []).reduce((acc, l) => acc + Number(l.amount), 0);

  return (
    <div className="w-full">
      <div className="px-6 py-4 flex items-center gap-2 border-b border-[#E5E5E5] bg-[#FAF9FD]">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[rgba(0,0,0,0.7)]" />
          <Input
            placeholder="Search description, category, account..."
            value={globalFilter ?? ''}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="pl-9 bg-white h-9 text-[14px] rounded-full border-[#E5E5E5] focus-visible:ring-[#000000] text-[#000000]"
          />
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <Table>
          <TableHeader className="bg-[#FAF9FD]">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="border-[#E5E5E5] hover:bg-[#FAF9FD]">
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="h-10 px-6">
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  className="border-[#E5E5E5] hover:bg-[#F5F5F5] transition-colors"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-3 px-6">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-[rgba(0,0,0,0.7)] text-sm">
                  No payments found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between py-4 px-6 border-t border-[#E5E5E5] bg-[#F5F5F5]/50">
        <span className="text-xs text-black/60">
          Page {table.getState().pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())}
        </span>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="rounded-full border-[#E5E5E5] h-8 px-4 text-[13px] text-[#000000] bg-white hover:bg-[#F5F5F5]"
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="rounded-full border-[#E5E5E5] h-8 px-4 text-[13px] text-[#000000] bg-white hover:bg-[#F5F5F5]"
          >
            Next
          </Button>
        </div>
      </div>

      {/* Double-Entry Ledger Inspector Modal */}
      <Dialog open={!!inspectTx} onOpenChange={(o) => !o && setInspectTx(null)}>
        <DialogContent className="sm:max-w-[520px] bg-white border border-[#E5E5E5] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-black text-xl font-semibold flex items-center gap-2">
              <Scale className="h-5 w-5" /> Double-Entry Ledger Proof
            </DialogTitle>
            <DialogDescription className="text-black/70">
              {inspectTx?.description} • {inspectTx ? formatDateShort(inspectTx.entryDate) : ''}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div className="rounded-xl border border-[#E5E5E5] overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-[#F5F5F5] text-xs uppercase tracking-wider text-black/60">
                  <tr>
                    <th className="text-left py-2.5 px-4">Account</th>
                    <th className="text-left py-2.5 px-4">Type</th>
                    <th className="text-right py-2.5 px-4">Posting</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {(inspectTx?.lines || []).map((line) => (
                    <tr key={line.id}>
                      <td className="py-2.5 px-4 font-medium text-black">{line.accountName}</td>
                      <td className="py-2.5 px-4 text-xs text-black/60">{line.accountType}</td>
                      <td
                        className={`py-2.5 px-4 text-right font-mono font-semibold ${
                          line.amount >= 0 ? 'text-[#00d97e]' : 'text-black'
                        }`}
                      >
                        {line.amount >= 0 ? '+' : '-'}
                        {line.formattedAmount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#F4F0FC] border border-[#E6E0F8]">
              <div className="flex items-center gap-2 text-xs font-medium text-black">
                <CheckCircle2 className="h-4 w-4 text-[#00d97e]" />
                Zero-Sum Ledger Invariant
              </div>
              <span className="font-mono text-sm font-bold text-black">
                SUM = {formatINR(inspectSum)}
              </span>
            </div>

            <div className="text-xs text-black/60 font-mono break-all px-1">
              Entry UUID: {inspectTx?.id}
            </div>
          </div>

          <DialogFooter>
            <Button onClick={() => setInspectTx(null)} className="halo-button h-9">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Reverse / Remove Modal */}
      <Dialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-[420px] bg-white border border-[#E5E5E5] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-black text-xl font-semibold">Remove Transaction?</DialogTitle>
            <DialogDescription className="text-black/70">
              SpendWise uses an immutable double-entry ledger. Removing{' '}
              <span className="font-semibold text-black">{deleteTarget?.description}</span> posts a
              balanced reversing entry so your balances, budgets, and KPIs immediately update while
              preserving your audit trail.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-3">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              className="rounded-full h-10 border-[#E5E5E5] text-black hover:bg-[#F5F5F5]"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmReverse}
              disabled={deleteTx.isPending}
              className="rounded-full h-10 px-6 bg-[#df1b41] hover:bg-[#c81639] text-white font-medium"
            >
              {deleteTx.isPending ? 'Reversing...' : 'Remove Transaction'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
