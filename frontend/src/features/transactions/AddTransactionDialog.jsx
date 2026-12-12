import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';
import { useAccounts } from '@/hooks/useAccounts';
import { useCreateTransaction } from '@/hooks/useTransactions';

export default function AddTransactionDialog() {
  const [open, setOpen] = useState(false);
  const { data: categories } = useCategories();
  const { data: accounts } = useAccounts();
  const createTx = useCreateTransaction();

  const { register, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: {
      type: 'EXPENSE',
      amount: '',
      description: '',
      categoryId: '',
      accountId: '',
      entryDate: new Date().toISOString().split('T')[0],
    },
  });

  const type = watch('type');
  const selectedAccountId = watch('accountId');
  const selectedCategoryId = watch('categoryId');

  const paymentAccounts = (accounts || []).filter(
    (a) => a.accountType === 'ASSET' || a.accountType === 'LIABILITY'
  );

  useEffect(() => {
    if (paymentAccounts.length > 0 && !selectedAccountId) {
      const def = paymentAccounts.find((a) => a.isDefault) || paymentAccounts[0];
      setValue('accountId', def.id);
    }
  }, [paymentAccounts, selectedAccountId, setValue]);

  const onSubmit = async (data) => {
    try {
      const allAccounts = accounts || [];
      const chosenPaymentAccount =
        allAccounts.find((a) => a.id === data.accountId) ||
        allAccounts.find((a) => a.accountType === 'ASSET' && a.isDefault) ||
        allAccounts.find((a) => a.accountType === 'ASSET');
      const defaultExpense = allAccounts.find((a) => a.accountType === 'EXPENSE');
      const defaultIncome = allAccounts.find((a) => a.accountType === 'INCOME');

      if (!chosenPaymentAccount || (!defaultExpense && data.type === 'EXPENSE') || (!defaultIncome && data.type === 'INCOME')) {
        toast.error('Required double-entry accounts were not found');
        return;
      }

      const amount = parseFloat(data.amount);
      if (isNaN(amount) || amount <= 0) {
        toast.error('Please enter a valid positive amount');
        return;
      }

      const lines =
        data.type === 'EXPENSE'
          ? [
              { accountId: defaultExpense.id, amount },
              { accountId: chosenPaymentAccount.id, amount: -amount },
            ]
          : [
              { accountId: chosenPaymentAccount.id, amount },
              { accountId: defaultIncome.id, amount: -amount },
            ];

      await createTx.mutateAsync({
        description: data.description,
        entryDate: data.entryDate,
        categoryId: data.categoryId || null,
        lines,
      });

      toast.success('Transaction recorded on ledger');
      setOpen(false);
      reset({
        type: 'EXPENSE',
        amount: '',
        description: '',
        categoryId: '',
        accountId: chosenPaymentAccount.id,
        entryDate: new Date().toISOString().split('T')[0],
      });
    } catch (error) {
      toast.error('Failed to add transaction: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="halo-button flex items-center px-5 h-10 text-[14px] cursor-pointer">
          <Plus className="mr-1.5 h-4 w-4" /> Add transaction
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[440px] bg-white border border-[#E5E5E5] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-[#000000] text-xl font-semibold">Record Transaction</DialogTitle>
          <DialogDescription className="text-[rgba(0,0,0,0.7)]">
            Creates an immutable, balanced double-entry journal posting.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-2 p-1 bg-[#F5F5F5] rounded-full">
            <button
              type="button"
              className={`h-9 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                type === 'EXPENSE' ? 'bg-black text-white' : 'text-black/70 hover:text-black'
              }`}
              onClick={() => {
                setValue('type', 'EXPENSE');
                setValue('categoryId', '');
              }}
            >
              Expense
            </button>
            <button
              type="button"
              className={`h-9 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                type === 'INCOME' ? 'bg-[#00d97e] text-black font-semibold' : 'text-black/70 hover:text-black'
              }`}
              onClick={() => {
                setValue('type', 'INCOME');
                setValue('categoryId', '');
              }}
            >
              Income
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount" className="text-black/70 text-xs font-semibold uppercase tracking-wider">
                Amount (₹)
              </Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                required
                {...register('amount')}
                className="h-10 border-[#E5E5E5] focus-visible:ring-black text-black font-mono"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="entryDate" className="text-black/70 text-xs font-semibold uppercase tracking-wider">
                Date
              </Label>
              <Input
                id="entryDate"
                type="date"
                required
                {...register('entryDate')}
                className="h-10 border-[#E5E5E5] focus-visible:ring-black text-black"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-black/70 text-xs font-semibold uppercase tracking-wider">
                {type === 'EXPENSE' ? 'Paid From' : 'Deposited Into'}
              </Label>
              <Select value={selectedAccountId} onValueChange={(val) => setValue('accountId', val)}>
                <SelectTrigger className="h-10 border-[#E5E5E5] focus:ring-black text-black">
                  <SelectValue placeholder="Select account" />
                </SelectTrigger>
                <SelectContent>
                  {paymentAccounts.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.name} ({a.accountType === 'LIABILITY' ? 'Credit' : 'Asset'})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-black/70 text-xs font-semibold uppercase tracking-wider">Category</Label>
              <Select value={selectedCategoryId} onValueChange={(val) => setValue('categoryId', val)}>
                <SelectTrigger className="h-10 border-[#E5E5E5] focus:ring-black text-black">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {(categories || []).map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-black/70 text-xs font-semibold uppercase tracking-wider">
              Description
            </Label>
            <Input
              id="description"
              placeholder="e.g., Groceries at Nature's Basket"
              required
              {...register('description')}
              className="h-10 border-[#E5E5E5] focus-visible:ring-black text-black"
            />
          </div>

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="rounded-full h-10 border-[#E5E5E5] text-black hover:bg-[#F5F5F5]"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createTx.isPending} className="halo-button h-10">
              {createTx.isPending ? 'Posting...' : 'Post Entry'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
