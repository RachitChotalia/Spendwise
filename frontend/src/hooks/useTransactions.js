import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export const useTransactions = ({ page = 0, size = 10, categoryId, type, startDate, endDate }) => {
  return useQuery({
    queryKey: ['transactions', { page, size, categoryId, type, startDate, endDate }],
    queryFn: async () => {
      const res = await api.get('/transactions', { params: { page, size, categoryId, type, startDate, endDate } });
      const data = res.data;
      if (data && data.content) {
        data.content = data.content.map(tx => {
          const expenseLine = tx.lines?.find(l => l.accountType === 'EXPENSE');
          const incomeLine = tx.lines?.find(l => l.accountType === 'INCOME');
          
          let amount = 0;
          let txType = 'EXPENSE';
          
          if (expenseLine) {
            amount = Math.abs(expenseLine.amount);
            txType = 'EXPENSE';
          } else if (incomeLine) {
            amount = Math.abs(incomeLine.amount);
            txType = 'INCOME';
          } else {
            amount = Math.abs(tx.lines?.[0]?.amount || 0);
          }

          return {
            ...tx,
            amount: amount,
            type: txType,
            category: {
              name: tx.categoryName || 'Uncategorized',
              color: txType === 'EXPENSE' ? '#000000' : '#00d97e'
            }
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
      // Use crypto.randomUUID() for idempotency key
      const headers = { 'Idempotency-Key': crypto.randomUUID() };
      const res = await api.post('/transactions', data, { headers });
      return res.data;
    },
    onSuccess: () => {
      // Invalidate both transactions and dashboard summary when a new transaction is added
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['categoryBreakdown'] });
      queryClient.invalidateQueries({ queryKey: ['spendingTrend'] });
    }
  });
};
