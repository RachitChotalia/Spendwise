import { useState } from 'react';
import { useBudgets, useUpsertBudget, useDeleteBudget } from '@/hooks/useBudgets';
import { useCategories } from '@/hooks/useCategories';
import { formatINR } from '@/lib/utils';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, AlertTriangle, CheckCircle2, Flame, Pencil, Trash2, Target } from 'lucide-react';

export default function BudgetsPage() {
  const now = new Date();
  const { data: budgets = [], isLoading } = useBudgets(now.getFullYear(), now.getMonth() + 1);
  const { data: categories = [] } = useCategories();
  const upsertBudget = useUpsertBudget();
  const deleteBudget = useDeleteBudget();

  const [open, setOpen] = useState(false);
  const [categoryId, setCategoryId] = useState('');
  const [monthlyLimit, setMonthlyLimit] = useState('');
  const [alertThresholdPct, setAlertThresholdPct] = useState('80');

  const totalLimit = budgets.reduce((sum, b) => sum + Number(b.monthlyLimit || 0), 0);
  const totalSpent = budgets.reduce((sum, b) => sum + Number(b.spent || 0), 0);
  const totalRemaining = totalLimit - totalSpent;
  const alertCount = budgets.filter((b) => b.status === 'WARNING' || b.status === 'EXCEEDED').length;

  const openCreate = () => {
    setCategoryId('');
    setMonthlyLimit('');
    setAlertThresholdPct('80');
    setOpen(true);
  };

  const openEdit = (budget) => {
    setCategoryId(budget.categoryId);
    setMonthlyLimit(String(budget.monthlyLimit));
    setAlertThresholdPct(String(budget.alertThresholdPct));
    setOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!categoryId) {
      toast.error('Please select a category');
      return;
    }
    const limitVal = parseFloat(monthlyLimit);
    if (isNaN(limitVal) || limitVal < 1) {
      toast.error('Please enter a valid monthly limit');
      return;
    }

    try {
      await upsertBudget.mutateAsync({
        categoryId,
        monthlyLimit: limitVal,
        alertThresholdPct: parseInt(alertThresholdPct || '80', 10),
      });
      toast.success('Budget saved');
      setOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save budget');
    }
  };

  const handleDelete = async (budget) => {
    try {
      await deleteBudget.mutateAsync(budget.id);
      toast.success(`Removed budget for ${budget.categoryName}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete budget');
    }
  };

  const statusBadge = (status) => {
    if (status === 'EXCEEDED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#df1b41]/10 text-[#df1b41]">
          <Flame className="h-3 w-3" /> Exceeded
        </span>
      );
    }
    if (status === 'WARNING') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-700">
          <AlertTriangle className="h-3 w-3" /> Approaching
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#00d97e]/15 text-emerald-700">
        <CheckCircle2 className="h-3 w-3" /> Healthy
      </span>
    );
  };

  const barColor = (status) => {
    if (status === 'EXCEEDED') return '#df1b41';
    if (status === 'WARNING') return '#f59e0b';
    return '#5E52B2';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] font-bold text-[#000000]">Smart Budgets</h1>
          <p className="text-[15px] text-[rgba(0,0,0,0.7)]">
            Real-time category spend limits, daily burn projections, and overrun alerts.
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button onClick={openCreate} className="halo-button flex items-center px-5 h-10 text-[14px] cursor-pointer">
              <Plus className="mr-1.5 h-4 w-4" /> Set budget
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] bg-white border border-[#E5E5E5] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-black text-xl font-semibold">Monthly Category Budget</DialogTitle>
              <DialogDescription className="text-black/70">
                Set a spending cap and early warning threshold for this category.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label className="text-black/70 text-xs font-semibold uppercase tracking-wider">Category</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger className="h-10 border-[#E5E5E5] focus:ring-black text-black">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="monthlyLimit" className="text-black/70 text-xs font-semibold uppercase tracking-wider">
                    Monthly Limit (₹)
                  </Label>
                  <Input
                    id="monthlyLimit"
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="10000"
                    value={monthlyLimit}
                    onChange={(e) => setMonthlyLimit(e.target.value)}
                    required
                    className="h-10 border-[#E5E5E5] focus-visible:ring-black text-black font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="threshold" className="text-black/70 text-xs font-semibold uppercase tracking-wider">
                    Alert At (%)
                  </Label>
                  <Input
                    id="threshold"
                    type="number"
                    min="1"
                    max="100"
                    value={alertThresholdPct}
                    onChange={(e) => setAlertThresholdPct(e.target.value)}
                    required
                    className="h-10 border-[#E5E5E5] focus-visible:ring-black text-black font-mono"
                  />
                </div>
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
                <Button type="submit" disabled={upsertBudget.isPending} className="halo-button h-10">
                  {upsertBudget.isPending ? 'Saving...' : 'Save Budget'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary KPI Row */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="halo-card p-6 bg-gradient-to-br from-white via-white to-[#F4F0FC] border-[#E6E0F8]">
          <p className="text-xs font-semibold uppercase tracking-wider text-black/60 mb-2">Total Budgeted</p>
          <div className="text-2xl font-bold font-mono text-black">{formatINR(totalLimit)}</div>
          <p className="text-xs text-black/60 mt-1">{budgets.length} active category limits</p>
        </div>

        <div className="halo-card p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-black/60 mb-2">Spent This Month</p>
          <div className="text-2xl font-bold font-mono text-black">{formatINR(totalSpent)}</div>
          <p className="text-xs text-black/60 mt-1">
            {totalLimit > 0 ? `${Math.round((totalSpent / totalLimit) * 100)}% of total cap` : 'No cap set'}
          </p>
        </div>

        <div className="halo-card p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-black/60 mb-2">
            {totalRemaining >= 0 ? 'Remaining Headroom' : 'Over Budget'}
          </p>
          <div className={`text-2xl font-bold font-mono ${totalRemaining >= 0 ? 'text-[#00d97e]' : 'text-[#df1b41]'}`}>
            {formatINR(Math.abs(totalRemaining))}
          </div>
          <p className="text-xs text-black/60 mt-1">Across budgeted categories</p>
        </div>

        <div className="halo-card p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-black/60 mb-2">Active Alerts</p>
          <div className={`text-2xl font-bold font-mono ${alertCount > 0 ? 'text-[#df1b41]' : 'text-black'}`}>
            {alertCount}
          </div>
          <p className="text-xs text-black/60 mt-1">
            {alertCount > 0 ? 'Categories near or over limit' : 'All budgets on track'}
          </p>
        </div>
      </div>

      {/* Budget Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="halo-card p-6 h-44 animate-pulse" />
          ))}
        </div>
      ) : budgets.length === 0 ? (
        <div className="halo-card p-12 text-center space-y-3">
          <div className="mx-auto h-12 w-12 rounded-full bg-[#F5F5F5] flex items-center justify-center">
            <Target className="h-6 w-6 text-black" />
          </div>
          <h3 className="text-lg font-semibold text-black">No budgets configured yet</h3>
          <p className="text-sm text-black/60 max-w-md mx-auto">
            Set monthly spending limits for categories like Food & Dining or Shopping to get real-time
            burn rate projections and overrun alerts.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {budgets.map((b) => {
            const fillWidth = Math.min(100, Math.max(0, b.percentUsed));
            const isOver = b.remaining < 0;
            return (
              <div key={b.id} className="halo-card p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: b.categoryColor || '#000000' }}
                    />
                    <div>
                      <h3 className="text-base font-semibold text-black">{b.categoryName}</h3>
                      <p className="text-xs text-black/60">Alert threshold at {b.alertThresholdPct}%</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {statusBadge(b.status)}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEdit(b)}
                      className="h-7 w-7 rounded-full text-black/50 hover:text-black hover:bg-[#F5F5F5]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(b)}
                      className="h-7 w-7 rounded-full text-black/50 hover:text-[#df1b41] hover:bg-[#df1b41]/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-mono font-bold text-black">
                      {b.formattedSpent}{' '}
                      <span className="font-sans font-normal text-black/60">of {b.formattedLimit}</span>
                    </span>
                    <span className="font-mono text-xs font-semibold text-black/70">{b.percentUsed}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-[#EFEBF9] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${fillWidth}%`, backgroundColor: barColor(b.status) }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#E5E5E5] text-xs">
                  <span className={isOver ? 'text-[#df1b41] font-semibold' : 'text-black/70'}>
                    {isOver ? `Exceeded by ${b.formattedRemaining}` : `${b.formattedRemaining} remaining`}
                  </span>
                  <span className="text-black/60 font-mono">
                    Projected month-end: {b.formattedProjectedSpend}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
