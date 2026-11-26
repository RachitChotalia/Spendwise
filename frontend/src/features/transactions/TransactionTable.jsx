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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatINR, formatDateShort } from '@/lib/utils';
import { ArrowUpDown, Search } from 'lucide-react';

export default function TransactionTable({ data }) {
  const [sorting, setSorting] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const columns = [
    {
      accessorKey: 'entryDate',
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')} className="-ml-4 h-8 text-[12px] font-semibold uppercase tracking-wider text-[rgba(0,0,0,0.7)] hover:bg-[#F5F5F5]">
          Date
          <ArrowUpDown className="ml-1 h-3 w-3" />
        </Button>
      ),
      cell: ({ row }) => <div className="text-[14px] text-[#000000]">{formatDateShort(row.getValue('entryDate'))}</div>,
    },
    {
      accessorKey: 'description',
      header: () => <div className="text-[12px] font-semibold uppercase tracking-wider text-[rgba(0,0,0,0.7)]">Description</div>,
      cell: ({ row }) => <div className="max-w-[200px] truncate text-[14px] text-[#000000] font-medium">{row.getValue('description')}</div>,
    },
    {
      accessorKey: 'category',
      header: () => <div className="text-[12px] font-semibold uppercase tracking-wider text-[rgba(0,0,0,0.7)]">Category</div>,
      cell: ({ row }) => {
        const category = row.getValue('category');
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] text-[12px] font-semibold" style={{ backgroundColor: `${category.color}15`, color: category.color }}>
            {category.name}
          </span>
        );
      },
      filterFn: (row, id, value) => value.includes(row.getValue(id).type),
    },
    {
      accessorKey: 'amount',
      header: ({ column }) => (
        <div className="text-right">
          <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')} className="-mr-4 h-8 text-[12px] font-semibold uppercase tracking-wider text-[rgba(0,0,0,0.7)] hover:bg-[#F5F5F5]">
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

        return (
          <div className={`text-right font-mono text-[14px] font-semibold ${isIncome ? 'text-[#00d97e]' : 'text-[#000000]'}`}>
            {isIncome ? '+' : ''}{formatted}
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

  return (
    <div className="w-full">
      <div className="px-6 py-4 flex items-center gap-2 border-b border-[#E5E5E5] bg-[#f7f9fc]">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[rgba(0,0,0,0.7)]" />
          <Input
            placeholder="Search payments..."
            value={globalFilter ?? ''}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="pl-9 bg-white h-9 text-[14px] rounded-[6px] border-[#E5E5E5] focus-visible:ring-[#000000] text-[#000000]"
          />
        </div>
      </div>
      
      <div className="w-full overflow-hidden">
        <Table>
          <TableHeader className="bg-[#f7f9fc]">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="border-[#E5E5E5] hover:bg-[#f7f9fc]">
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
                <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'} className="border-[#E5E5E5] hover:bg-[#F5F5F5] transition-colors">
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
      
      <div className="flex items-center justify-end space-x-2 py-4 px-6 border-t border-[#E5E5E5] bg-[#f7f9fc]">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
          className="rounded-[6px] border-[#E5E5E5] h-8 text-[13px] text-[#000000] bg-white hover:bg-[#F5F5F5]"
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
          className="rounded-[6px] border-[#E5E5E5] h-8 text-[13px] text-[#000000] bg-white hover:bg-[#F5F5F5]"
        >
          Next
        </Button>
      </div>
    </div>
  );
}
