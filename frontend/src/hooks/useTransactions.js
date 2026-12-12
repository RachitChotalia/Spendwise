import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

const invalidateLedgerQueries = (queryClient) => {
  queryClient.invalidateQueries({ queryKey: ['transactions'] });
  queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
  queryClient.invalidateQueries({ queryKey: ['categoryBreakdown'] });
  queryClient.invalidateQueries({ queryKey: ['spendingTrend'] });
  queryClient.invalidateQueries({ queryKey: ['accountBalances'] });
  queryClient.invalidateQueries({ queryKey: ['budgets'] });
};

export const useTransactions = ({
  page = 0,
  size = 50,
  categoryId,
  type,
  startDate,
  endDate,
  includeReversed = false,
}) => {
  return useQuery({
    queryKey: ['transactions', { page, size, categoryId, type, startDate, endDate, includeReversed }],
    queryFn: async () => {
      const res = await api.get('/transactions', {
        params: { page, size, categoryId, type, startDate, endDate, includeReversed },
      });
      const data = res.data;
      if (data && data.content) {
        data.content = data.content.map((tx) => {
          const expenseLine = tx.lines?.find((l) => l.accountType === 'EXPENSE');
          const incomeLine = tx.lines?.find((l) => l.accountType === 'INCOME');
          const assetOrLiabilityCredit = tx.lines?.find(
            (l) => (l.accountType === 'ASSET' || l.accountType === 'LIABILITY') && l.amount < 0
          );
          const assetOrLiabilityDebit = tx.lines?.find(
            (l) => (l.accountType === 'ASSET' || l.accountType === 'LIABILITY') && l.amount > 0
          );

          let amount = 0;
          let txType = 'TRANSFER';
          let accountLabel = '';

          if (expenseLine) {
            amount = Math.abs(expenseLine.amount);
            txType = 'EXPENSE';
            accountLabel = assetOrLiabilityCredit?.accountName || assetOrLiabilityDebit?.accountName || '';
          } else if (incomeLine) {
            amount = Math.abs(incomeLine.amount);
            txType = 'INCOME';
            accountLabel = assetOrLiabilityDebit?.accountName || assetOrLiabilityCredit?.accountName || '';
          } else {
            amount = Math.abs(tx.lines?.[0]?.amount || 0);
            txType = 'TRANSFER';
            if (assetOrLiabilityCredit && assetOrLiabilityDebit) {
              accountLabel = `${assetOrLiabilityCredit.accountName} → ${assetOrLiabilityDebit.accountName}`;
            }
          }

          return {
            ...tx,
            amount,
            type: txType,
            accountLabel,
            category: {
              name: tx.categoryName || (txType === 'TRANSFER' ? 'Transfer' : 'Uncategorized'),
              color:
                txType === 'EXPENSE'
                  ? '#000000'
                  : txType === 'INCOME'
                  ? '#00d97e'
                  : '#2B2644',
            },
          };
        });
      }
      return data;
    },
  });
};

export const useCreateTransaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data) => {
      const headers = { 'Idempotency-Key': crypto.randomUUID() };
      const res = await api.post('/transactions', data, { headers });
      return res.data;
    },
    onSuccess: () => invalidateLedgerQueries(queryClient),
  });
};

export const useTransferFunds = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data) => {
      const headers = { 'Idempotency-Key': crypto.randomUUID() };
      const res = await api.post('/transactions/transfer', data, { headers });
      return res.data;
    },
    onSuccess: () => invalidateLedgerQueries(queryClient),
  });
};

export const useDeleteTransaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, reason }) => {
      const res = await api.delete(`/transactions/${id}`, {
        params: reason ? { reason } : undefined,
      });
      return res.data;
    },
    onSuccess: () => invalidateLedgerQueries(queryClient),
  });
};
