import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/features/auth/useAuth';

// Layout
import AppLayout from '@/components/layout/AppLayout';

// Pages
import LandingPage from '@/features/landing/LandingPage';
import FeaturesPage from '@/features/public/FeaturesPage';
import MethodologyPage from '@/features/public/MethodologyPage';
import SecurityPage from '@/features/public/SecurityPage';
import HelpPage from '@/features/public/HelpPage';
import BlogPage from '@/features/public/BlogPage';
import LoginPage from '@/features/auth/LoginPage';
import RegisterPage from '@/features/auth/RegisterPage';
import DashboardPage from '@/features/dashboard/DashboardPage';
import TransactionsPage from '@/features/transactions/TransactionsPage';
import CategoriesPage from '@/features/categories/CategoriesPage';
import BudgetsPage from '@/features/budgets/BudgetsPage';
import WealthPage from '@/features/wealth/WealthPage';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/methodology" element={<MethodologyPage />} />
            <Route path="/security" element={<SecurityPage />} />
            <Route path="/help" element={<HelpPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected routes wrapped in layout */}
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/transactions" element={<TransactionsPage />} />
              <Route path="/budgets" element={<BudgetsPage />} />
              <Route path="/wealth" element={<WealthPage />} />
              <Route path="/categories" element={<CategoriesPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        <Toaster theme="light" position="top-right" />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
