import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';
import { useCreateTransaction } from '@/hooks/useTransactions';
import { api } from '@/lib/api';

export default function AddTransactionDialog() {
  const [open, setOpen] = useState(false);
  const { data: categories } = useCategories();
  const createTx = useCreateTransaction();
  
  const { register, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: {
      type: 'EXPENSE',
      amount: '',
      description: '',
      categoryId: '',
      entryDate: new Date().toISOString().split('T')[0],
    }
  });
  
  const type = watch('type');
  
  const filteredCategories = categories || [];

  const onSubmit = async (data) => {
    try {
      // Fetch accounts to build double-entry lines
      const { data: accounts } = await api.get('/accounts');
      
      const defaultAsset = accounts.find(a => a.accountType === 'ASSET' && a.isDefault) || accounts.find(a => a.accountType === 'ASSET');
      const defaultExpense = accounts.find(a => a.accountType === 'EXPENSE');
      const defaultIncome = accounts.find(a => a.accountType === 'INCOME');

      if (!defaultAsset || (!defaultExpense && data.type === 'EXPENSE') || (!defaultIncome && data.type === 'INCOME')) {
        toast.error('Failed to find required accounts for double-entry');
        return;
      }

      const amount = parseFloat(data.amount);
      const lines = [];

      if (data.type === 'EXPENSE') {
        // Debit Expense, Credit Asset (Cash decreases)
        lines.push({ accountId: defaultExpense.id, amount: amount });
        lines.push({ accountId: defaultAsset.id, amount: -amount });
      } else {
        // Debit Asset (Cash increases), Credit Income
        lines.push({ accountId: defaultAsset.id, amount: amount });
        lines.push({ accountId: defaultIncome.id, amount: -amount });
      }

      const payload = {
        description: data.description,
        entryDate: data.entryDate,
        categoryId: data.categoryId,
        lines: lines
      };

      await createTx.mutateAsync(payload);
      
      toast.success('Transaction added successfully');
      setOpen(false);
      reset();
    } catch (error) {
      toast.error('Failed to add transaction: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90 glow-sm">
          <Plus className="mr-2 h-4 w-4" /> Add Transaction
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] glass-strong border-border/50">
        <DialogHeader>
          <DialogTitle>Add Transaction</DialogTitle>
          <DialogDescription>
            Enter the details of your transaction.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="grid grid-cols-2 gap-4">
            <Button 
              type="button" 
              variant={type === 'EXPENSE' ? 'default' : 'outline'}
              className={type === 'EXPENSE' ? 'bg-rose-500 hover:bg-rose-600' : ''}
              onClick={() => { setValue('type', 'EXPENSE'); setValue('categoryId', ''); }}
            >
              Expense
            </Button>
            <Button 
              type="button" 
              variant={type === 'INCOME' ? 'default' : 'outline'}
              className={type === 'INCOME' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}
              onClick={() => { setValue('type', 'INCOME'); setValue('categoryId', ''); }}
            >
              Income
            </Button>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="amount">Amount (₹)</Label>
            <Input id="amount" type="number" step="0.01" required {...register('amount')} className="bg-background/50" />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select onValueChange={(val) => setValue('categoryId', val)} required value={watch('categoryId')}>
              <SelectTrigger className="bg-background/50">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {filteredCategories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input id="description" required {...register('description')} className="bg-background/50" />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="entryDate">Date</Label>
            <Input id="entryDate" type="date" required {...register('entryDate')} className="bg-background/50" />
          </div>
          
          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={createTx.isPending}>
              {createTx.isPending ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
