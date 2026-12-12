import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/features/auth/useAuth';
import Header from './Header';

export default function AppLayout() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F5F5]">
        <div className="h-8 w-8 rounded-full border-2 border-[#E5E5E5] border-t-[#5E52B2] animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <Header />
      <main className="flex-1 px-6 pb-12 pt-4">
        <div className="mx-auto w-full max-w-[88rem]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
