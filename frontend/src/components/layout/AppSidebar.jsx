import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/useAuth';
import { cn } from '@/lib/utils';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { LayoutDashboard, ReceiptText, Tags, LogOut, Target, Landmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LogoIcon } from '@/components/ui/LogoIcon';

export default function AppSidebar() {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const { setOpenMobile, setOpen, isMobile } = useSidebar();

  const navItems = [
    { title: 'Home', url: '/dashboard', icon: LayoutDashboard },
    { title: 'Payments', url: '/transactions', icon: ReceiptText },
    { title: 'Budgets', url: '/budgets', icon: Target },
    { title: 'Wealth & Accounts', url: '/wealth', icon: Landmark },
    { title: 'Categories', url: '/categories', icon: Tags },
  ];

  const handleNavClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    } else {
      setOpen(false);
    }
  };

  return (
    <Sidebar variant="inset" className="border-r border-[#E5E5E5] bg-white">
      <SidebarHeader className="p-6">
        <Link to="/" onClick={handleNavClick} className="flex flex-row items-center gap-2.5 hover:opacity-80 transition-opacity">
          <LogoIcon className="h-6 w-6 text-black" />
          <span className="text-xl font-bold tracking-tight text-[#000000]">SpendWise</span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="pt-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="px-3 space-y-1">
              {navItems.map((item) => {
                const isActive = pathname.startsWith(item.url);
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                      className={cn(
                        'rounded-[10px] transition-all duration-200',
                        isActive ? 'bg-[#EFEBF9]' : 'hover:bg-[#F7F5FC]'
                      )}
                    >
                      <Link to={item.url} onClick={handleNavClick} className="flex items-center gap-3 py-2 px-3">
                        <item.icon className={cn('h-4 w-4', isActive ? 'text-[#5E52B2]' : 'text-[rgba(0,0,0,0.7)]')} />
                        <span className={cn('text-sm font-medium', isActive ? 'text-[#2B2644] font-semibold' : 'text-[rgba(0,0,0,0.7)]')}>
                          {item.title}
                        </span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="flex items-center gap-3 p-3 rounded-xl border border-[#EAE4FA] bg-[#F7F5FC]">
          <div className="flex flex-col flex-1 overflow-hidden">
            <span className="text-sm font-semibold text-[#000000] truncate">{user?.name}</span>
            <span className="text-xs text-[rgba(0,0,0,0.7)] truncate">{user?.email}</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={logout}
            className="h-8 w-8 text-[rgba(0,0,0,0.7)] hover:text-[#df1b41] hover:bg-white rounded-full shrink-0 transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
