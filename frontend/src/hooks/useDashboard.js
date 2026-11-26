import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export const useDashboardSummary = (month, year) => {
  return useQuery({
    queryKey: ['dashboardSummary', month, year],
    queryFn: async () => {
      const res = await api.get('/dashboard/summary', { params: { month, year } });
      const d = res.data;
      
      // Calculate savings rate
      const income = d.totalIncome || 0;
      const expense = d.totalExpense || 0;
      const rate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;
      
      return {
        totalBalance: d.netSavings, // proxy for total balance for now
        monthlyIncome: d.totalIncome,
        monthlyExpense: d.totalExpense,
        savingsRate: Math.max(0, rate)
      };
    },
  });
};

export const useSpendingTrend = (months = 6) => {
  return useQuery({
    queryKey: ['spendingTrend', months],
    queryFn: async () => {
      const res = await api.get('/dashboard/trend', { params: { months } });
      return res.data.map(item => ({
        month: item.label,
        amount: item.totalExpense,
        income: item.totalIncome,
        expense: item.totalExpense
      }));
    },
  });
};

export const useCategoryBreakdown = (month, year) => {
  return useQuery({
    queryKey: ['categoryBreakdown', month, year],
    queryFn: async () => {
      const res = await api.get('/dashboard/categories', { params: { month, year } });
      return res.data.map(item => ({
        name: item.categoryName,
        amount: item.totalAmount,
        color: item.color || '#000000'
      }));
    },
  });
};
