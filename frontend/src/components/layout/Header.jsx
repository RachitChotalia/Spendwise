import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, AlertTriangle, Flame, CheckCircle2, LogOut, Menu, X, ChevronDown } from 'lucide-react';
import { LogoIcon } from '@/components/ui/LogoIcon';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useBudgets } from '@/hooks/useBudgets';
import { useAuth } from '@/features/auth/useAuth';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { title: 'Overview', url: '/dashboard' },
  { title: 'Payments', url: '/transactions' },
  { title: 'Budgets', url: '/budgets' },
  { title: 'Wealth', url: '/wealth' },
  { title: 'Categories', url: '/categories' },
];

export default function Header() {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const now = new Date();
  const { data: budgets = [] } = useBudgets(now.getFullYear(), now.getMonth() + 1);
  const alerts = budgets.filter((b) => b.status === 'WARNING' || b.status === 'EXCEEDED');

  const displayName = user?.name?.split(' ')[0] || 'Account';

  return (
    <header className="sticky top-0 z-30 w-full bg-[#F5F5F5]/90 backdrop-blur-md">
      <nav className="max-w-[88rem] mx-auto px-6 py-5">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Brand */}
          <Link to="/" className="flex items-center gap-2 hover:opacity-85 transition-opacity shrink-0">
            <LogoIcon className="w-7 h-7 text-black" />
            <span className="text-2xl font-medium tracking-tight text-black">SpendWise</span>
          </Link>

          {/* Center: Horizontal Navigation (mirrors Landing Page nav) */}
          <div className="hidden md:flex items-center gap-2 lg:gap-4 text-base font-medium">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname.startsWith(item.url);
              return (
                <Link
                  key={item.url}
                  to={item.url}
                  className={cn(
                    'px-4 py-1.5 rounded-full transition-colors duration-200',
                    isActive
                      ? 'bg-[#EFEBF9] text-[#2B2644] font-semibold'
                      : 'text-gray-700 hover:text-black hover:bg-black/5'
                  )}
                >
                  {item.title}
                </Link>
              );
            })}
          </div>

          {/* Right: Live Budget Alerts + Account Pill */}
          <div className="flex items-center gap-3 shrink-0">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Budget alerts"
                  className="relative h-10 w-10 text-black/70 hover:text-[#2B2644] hover:bg-[#EFEBF9] rounded-full transition-colors cursor-pointer"
                >
                  <Bell className="h-4 w-4" />
                  {alerts.length > 0 && (
                    <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-[#df1b41]" />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 rounded-2xl border border-[#E5E5E5] bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-black">Budget Alerts</h3>
                  <Link to="/budgets" className="text-xs font-medium text-[#5E52B2] hover:underline">
                    View all
                  </Link>
                </div>
                {alerts.length === 0 ? (
                  <div className="flex items-center gap-2.5 py-3 text-xs text-black/70">
                    <CheckCircle2 className="h-4 w-4 text-[#00d97e] shrink-0" />
                    <span>All configured budgets are on track this month.</span>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {alerts.map((a) => (
                      <Link
                        key={a.id}
                        to="/budgets"
                        className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#F7F5FC] hover:bg-[#EFEBF9] transition-colors"
                      >
                        {a.status === 'EXCEEDED' ? (
                          <Flame className="h-4 w-4 text-[#df1b41] shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-black truncate">{a.categoryName}</p>
                          <p className="text-[11px] text-black/70">
                            {a.formattedSpent} of {a.formattedLimit} ({a.percentUsed}%)
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </PopoverContent>
            </Popover>

            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 bg-black text-white text-sm md:text-base font-medium px-6 py-2.5 rounded-full hover:bg-gray-800 transition-colors duration-200 cursor-pointer"
                >
                  <span>{displayName}</span>
                  <ChevronDown className="h-4 w-4 opacity-80" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-60 rounded-2xl border border-[#E5E5E5] bg-white p-3 shadow-sm">
                <div className="px-3 py-2 border-b border-[#E5E5E5] mb-2">
                  <p className="text-sm font-semibold text-black truncate">{user?.name || 'SpendWise User'}</p>
                  <p className="text-xs text-black/60 truncate">{user?.email}</p>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-[#df1b41] hover:bg-[#df1b41]/10 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </PopoverContent>
            </Popover>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden h-10 w-10 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-black hover:bg-[#EFEBF9] transition-colors"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Horizontal / Collapsible Nav */}
        {mobileOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-[#E5E5E5] flex flex-wrap gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname.startsWith(item.url);
              return (
                <Link
                  key={item.url}
                  to={item.url}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'px-4 py-1.5 rounded-full text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[#EFEBF9] text-[#2B2644] font-semibold'
                      : 'bg-white text-gray-700 hover:text-black'
                  )}
                >
                  {item.title}
                </Link>
              );
            })}
          </div>
        )}
      </nav>
    </header>
  );
}
