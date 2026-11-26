import { create } from 'zustand';

export const useUiStore = create((set) => ({
  isSidebarOpen: true,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  
  // Transaction Filters
  transactionFilters: {
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    type: 'ALL', // ALL, INCOME, EXPENSE
    categoryId: 'ALL',
  },
  setTransactionFilters: (filters) => set((state) => ({ 
    transactionFilters: { ...state.transactionFilters, ...filters } 
  })),
}));
