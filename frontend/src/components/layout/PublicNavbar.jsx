import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { LogoIcon } from '@/components/ui/LogoIcon';
import { useAuth } from '@/features/auth/useAuth';
import { cn } from '@/lib/utils';

const PUBLIC_NAV_ITEMS = [
  { title: 'Features', url: '/features' },
  { title: 'Methodology', url: '/methodology' },
  { title: 'Security', url: '/security' },
  { title: 'Help', url: '/help' },
  { title: 'Blog', url: '/blog' },
];

export default function PublicNavbar({ overlay = false }) {
  const { pathname } = useLocation();
  const { isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav
      className={cn(
        'z-20 px-6 py-5',
        overlay
          ? 'absolute top-0 left-0 right-0'
          : 'sticky top-0 bg-[#F5F5F5]/90 backdrop-blur-md'
      )}
    >
      <div className={cn('flex items-center justify-between', !overlay && 'max-w-[88rem] mx-auto')}>
        <Link to="/" className="flex items-center gap-2 hover:opacity-85 transition-opacity">
          <LogoIcon className="w-7 h-7 text-black" />
          <span className="text-2xl font-medium tracking-tight text-black">SpendWise</span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-base font-medium">
          {PUBLIC_NAV_ITEMS.map((item) => {
            const isActive = pathname === item.url;
            return (
              <Link
                key={item.url}
                to={item.url}
                className={cn(
                  'transition-colors duration-200',
                  isActive
                    ? 'text-[#5E52B2] font-semibold'
                    : 'text-gray-700 hover:text-black'
                )}
              >
                {item.title}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="bg-black text-white text-sm md:text-base font-medium px-7 py-2.5 rounded-full hover:bg-gray-800 transition-colors duration-200 inline-block"
            >
              Go to Dashboard
            </Link>
          ) : (
            <Link
              to="/login"
              className="bg-black text-white text-sm md:text-base font-medium px-7 py-2.5 rounded-full hover:bg-gray-800 transition-colors duration-200 inline-block"
            >
              Open Wallet
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden h-10 w-10 rounded-full bg-white/80 border border-[#E5E5E5] flex items-center justify-center text-black"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden mt-3 p-3 rounded-2xl bg-white border border-[#E5E5E5] flex flex-wrap gap-2 shadow-sm">
          {PUBLIC_NAV_ITEMS.map((item) => {
            const isActive = pathname === item.url;
            return (
              <Link
                key={item.url}
                to={item.url}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'px-4 py-1.5 rounded-full text-sm font-medium transition-colors',
                  isActive ? 'bg-[#EFEBF9] text-[#2B2644]' : 'text-gray-700 hover:bg-[#F5F5F5]'
                )}
              >
                {item.title}
              </Link>
            );
          })}
        </div>
      )}
    </nav>
  );
}
