import { useState } from 'react';
import { useAccountBalances, useAccounts, useCreateAccount, useDeleteAccount } from '@/hooks/useAccounts';
import { useTransferFunds } from '@/hooks/useTransactions';
import { formatINR } from '@/lib/utils';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { ArrowLeftRight, Plus, Landmark, CreditCard, Trash2, ShieldCheck } from 'lucide-react';

export default function WealthPage() {
  const { data: balances = [], isLoading } = useAccountBalances();
  const { data: accounts = [] } = useAccounts();
  const createAccount = useCreateAccount();
  const deleteAccount = useDeleteAccount();
  const transferFunds = useTransferFunds();

  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('ASSET');

  const [transferOpen, setTransferOpen] = useState(false);
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]);

  const accountMetaById = Object.fromEntries((accounts || []).map((a) => [a.id, a]));

  const assetAccounts = balances.filter((b) => b.accountType === 'ASSET');
  const liabilityAccounts = balances.filter((b) => b.accountType === 'LIABILITY');
  const balanceSheetAccounts = balances.filter(
    (b) => b.accountType === 'ASSET' || b.accountType === 'LIABILITY'
  );

  const totalAssets = assetAccounts.reduce((sum, a) => sum + Number(a.balance || 0), 0);
  // In double-entry ledger, liabilities accumulate negative balances when credit is used
  const totalLiabilities = liabilityAccounts.reduce(
    (sum, a) => sum + Math.max(0, -Number(a.balance || 0)),
    0
  );
  const netWorth = totalAssets - totalLiabilities;

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    try {
      await createAccount.mutateAsync({ name: newName.trim(), accountType: newType });
      toast.success(`Created account "${newName.trim()}"`);
      setNewName('');
      setNewType('ASSET');
      setAddOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create account');
    }
  };

  const handleDeleteAccount = async (acc) => {
    try {
      await deleteAccount.mutateAsync(acc.accountId);
      toast.success(`Removed account "${acc.accountName}"`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Cannot remove account');
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    if (!fromId || !toId) {
      toast.error('Select both source and destination accounts');
      return;
    }
    if (fromId === toId) {
      toast.error('Source and destination accounts must differ');
      return;
    }
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      toast.error('Enter a valid positive amount');
      return;
    }

    try {
      await transferFunds.mutateAsync({
        fromAccountId: fromId,
        toAccountId: toId,
        amount: amt,
        description: description.trim() || undefined,
        entryDate,
      });
      toast.success('Double-entry transfer posted');
      setAmount('');
      setDescription('');
      setTransferOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Transfer failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] font-bold text-[#000000]">Wealth & Accounts</h1>
          <p className="text-[15px] text-[rgba(0,0,0,0.7)]">
            Live balance sheet across assets and liabilities with zero-sum account transfers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Dialog open={transferOpen} onOpenChange={setTransferOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="rounded-full h-10 px-5 border-[#E5E5E5] bg-white text-black hover:bg-[#F5F5F5]"
              >
                <ArrowLeftRight className="mr-1.5 h-4 w-4" /> Transfer funds
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[440px] bg-white border border-[#E5E5E5] rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-black text-xl font-semibold">Transfer Between Accounts</DialogTitle>
                <DialogDescription className="text-black/70">
                  Moves wealth between accounts (e.g., Bank → Investments or Bank → Credit Card) without
                  distorting your income or expense analytics.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleTransfer} className="space-y-4 pt-2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-black/70 text-xs font-semibold uppercase tracking-wider">From Account</Label>
                    <Select value={fromId} onValueChange={setFromId}>
                      <SelectTrigger className="h-10 border-[#E5E5E5] text-black">
                        <SelectValue placeholder="Source" />
                      </SelectTrigger>
                      <SelectContent>
                        {balanceSheetAccounts.map((a) => (
                          <SelectItem key={a.accountId} value={a.accountId}>
                            {a.accountName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-black/70 text-xs font-semibold uppercase tracking-wider">To Account</Label>
                    <Select value={toId} onValueChange={setToId}>
                      <SelectTrigger className="h-10 border-[#E5E5E5] text-black">
                        <SelectValue placeholder="Destination" />
                      </SelectTrigger>
                      <SelectContent>
                        {balanceSheetAccounts.map((a) => (
                          <SelectItem key={a.accountId} value={a.accountId}>
                            {a.accountName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="transferAmount" className="text-black/70 text-xs font-semibold uppercase tracking-wider">
                      Amount (₹)
                    </Label>
                    <Input
                      id="transferAmount"
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                      className="h-10 border-[#E5E5E5] text-black font-mono"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="transferDate" className="text-black/70 text-xs font-semibold uppercase tracking-wider">
                      Date
                    </Label>
                    <Input
                      id="transferDate"
                      type="date"
                      value={entryDate}
                      onChange={(e) => setEntryDate(e.target.value)}
                      required
                      className="h-10 border-[#E5E5E5] text-black"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="transferDesc" className="text-black/70 text-xs font-semibold uppercase tracking-wider">
                    Note (optional)
                  </Label>
                  <Input
                    id="transferDesc"
                    placeholder="e.g., Monthly SIP allocation"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="h-10 border-[#E5E5E5] text-black"
                  />
                </div>

                <DialogFooter className="pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setTransferOpen(false)}
                    className="rounded-full h-10 border-[#E5E5E5] text-black hover:bg-[#F5F5F5]"
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={transferFunds.isPending} className="halo-button h-10">
                    {transferFunds.isPending ? 'Posting...' : 'Confirm Transfer'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <button className="halo-button flex items-center px-5 h-10 text-[14px] cursor-pointer">
                <Plus className="mr-1.5 h-4 w-4" /> Add account
              </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[400px] bg-white border border-[#E5E5E5] rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-black text-xl font-semibold">New Ledger Account</DialogTitle>
                <DialogDescription className="text-black/70">
                  Add a bank account, brokerage wallet, or credit card to your chart of accounts.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateAccount} className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label htmlFor="accName" className="text-black/70 text-xs font-semibold uppercase tracking-wider">
                    Account Name
                  </Label>
                  <Input
                    id="accName"
                    placeholder="e.g., HDFC Savings or Zerodha Demat"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required
                    className="h-10 border-[#E5E5E5] text-black"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-black/70 text-xs font-semibold uppercase tracking-wider">Account Type</Label>
                  <Select value={newType} onValueChange={setNewType}>
                    <SelectTrigger className="h-10 border-[#E5E5E5] text-black">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ASSET">Asset (Bank, Cash, Investments)</SelectItem>
                      <SelectItem value="LIABILITY">Liability (Credit Card, Loan)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter className="pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setAddOpen(false)}
                    className="rounded-full h-10 border-[#E5E5E5] text-black hover:bg-[#F5F5F5]"
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createAccount.isPending} className="halo-button h-10">
                    {createAccount.isPending ? 'Creating...' : 'Create Account'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Hero Net Worth Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 relative overflow-hidden bg-[#2B2644] text-white rounded-2xl p-8 flex flex-col justify-between min-h-[180px]">
          <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-[#8B7FE8]/25 blur-3xl pointer-events-none" />
          <div className="relative z-10 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/60">
              Verified Double-Entry Net Worth
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#97FBD1] font-medium">
              <ShieldCheck className="h-4 w-4" /> Real-time Ledger
            </span>
          </div>
          <div className="relative z-10 mt-4">
            <div className="text-4xl md:text-5xl font-bold font-mono tracking-tight text-white">
              {formatINR(netWorth)}
            </div>
            <p className="text-sm text-white/60 mt-2">
              Total Assets ({formatINR(totalAssets)}) minus Outstanding Liabilities ({formatINR(totalLiabilities)})
            </p>
          </div>
        </div>

        <div className="halo-card p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-black/60 mb-1">Balance Sheet Split</p>
            <h3 className="text-base font-semibold text-black">Assets vs Liabilities</h3>
          </div>
          <div className="space-y-4 my-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-black/70">Total Assets</span>
                <span className="font-mono font-bold text-[#00d97e]">{formatINR(totalAssets)}</span>
              </div>
              <div className="w-full h-2 bg-[#F5F5F5] rounded-full overflow-hidden">
                <div className="h-full bg-[#00d97e] rounded-full" style={{ width: totalAssets > 0 ? '100%' : '0%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-black/70">Total Liabilities</span>
                <span className="font-mono font-bold text-[#df1b41]">{formatINR(totalLiabilities)}</span>
              </div>
              <div className="w-full h-2 bg-[#F5F5F5] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#df1b41] rounded-full"
                  style={{
                    width:
                      totalAssets > 0
                        ? `${Math.min(100, Math.round((totalLiabilities / totalAssets) * 100))}%`
                        : totalLiabilities > 0
                        ? '100%'
                        : '0%',
                  }}
                />
              </div>
            </div>
          </div>
          <p className="text-xs text-black/60">
            {balanceSheetAccounts.length} balance-sheet accounts tracked
          </p>
        </div>
      </div>

      {/* Assets Grid */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-black flex items-center gap-2">
          <Landmark className="h-4 w-4" /> Assets & Investments
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            [1, 2, 3].map((i) => <div key={i} className="halo-card p-6 h-28 animate-pulse" />)
          ) : (
            assetAccounts.map((acc) => {
              const meta = accountMetaById[acc.accountId];
              const isCustom = meta && !meta.isDefault;
              return (
                <div key={acc.accountId} className="halo-card p-5 flex items-center justify-between group">
                  <div>
                    <span className="inline-block text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-[#EFEBF9] text-[#5E52B2]">
                      Asset
                    </span>
                    <h3 className="text-base font-semibold text-black mt-1.5">{acc.accountName}</h3>
                    <p className="text-xl font-bold font-mono text-black mt-2">{acc.formattedBalance}</p>
                  </div>
                  {isCustom && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteAccount(acc)}
                      title="Delete unused account"
                      className="h-8 w-8 rounded-full text-black/40 hover:text-[#df1b41] hover:bg-[#df1b41]/10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Liabilities Grid */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-black flex items-center gap-2">
          <CreditCard className="h-4 w-4" /> Liabilities & Credit
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {liabilityAccounts.map((acc) => {
            const meta = accountMetaById[acc.accountId];
            const isCustom = meta && !meta.isDefault;
            const owed = Math.max(0, -Number(acc.balance || 0));
            return (
              <div key={acc.accountId} className="halo-card p-5 flex items-center justify-between group">
                <div>
                  <p className="text-xs uppercase tracking-wider font-semibold text-[#df1b41]">Liability</p>
                  <h3 className="text-base font-semibold text-black mt-0.5">{acc.accountName}</h3>
                  <p className="text-xl font-bold font-mono text-black mt-2">
                    {owed > 0 ? `${formatINR(owed)} owed` : formatINR(0)}
                  </p>
                </div>
                {isCustom && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteAccount(acc)}
                    title="Delete unused account"
                    className="h-8 w-8 rounded-full text-black/40 hover:text-[#df1b41] hover:bg-[#df1b41]/10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
