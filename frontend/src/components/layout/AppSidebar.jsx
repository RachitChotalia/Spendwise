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
import { LayoutDashboard, ReceiptText, Tags, LogOut, WalletCards } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AppSidebar() {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const { setOpenMobile, setOpen, isMobile } = useSidebar();
  
  const navItems = [
    { title: 'Home', url: '/dashboard', icon: LayoutDashboard },
    { title: 'Payments', url: '/transactions', icon: ReceiptText },
    { title: 'Categories', url: '/categories', icon: Tags },
  ];

  const handleNavClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    } else {
      // If you want it to collapse on desktop navigation as well
      setOpen(false);
    }
  };

  return (
    <Sidebar variant="inset" className="border-r border-[#E5E5E5] bg-white">
      <SidebarHeader className="p-6">
        <Link to="/" onClick={handleNavClick} className="flex flex-row items-center gap-3 hover:opacity-80 transition-opacity">
          <div className="flex items-center justify-center h-8 w-8 rounded-md bg-[#000000]">
            <WalletCards className="h-4 w-4 text-white" />
          </div>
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
                    <SidebarMenuButton asChild isActive={isActive} tooltip={item.title} className={cn("rounded-[6px] transition-all duration-200", isActive ? "bg-[#F5F5F5]" : "hover:bg-[#F5F5F5]")}>
                      <Link to={item.url} onClick={handleNavClick} className="flex items-center gap-3 py-2 px-3">
                        <item.icon className={cn("h-4 w-4", isActive ? "text-[#000000]" : "text-[rgba(0,0,0,0.7)]")} />
                        <span className={cn("text-sm font-medium", isActive ? "text-[#000000]" : "text-[rgba(0,0,0,0.7)]")}>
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
        <div className="flex items-center gap-3 p-3 rounded-[6px] border border-[#E5E5E5] bg-[#f7f9fc]">
          <div className="flex flex-col flex-1 overflow-hidden">
            <span className="text-sm font-semibold text-[#000000] truncate">{user?.name}</span>
            <span className="text-xs text-[rgba(0,0,0,0.7)] truncate">{user?.email}</span>
          </div>
          <Button variant="ghost" size="icon" onClick={logout} className="h-8 w-8 text-[rgba(0,0,0,0.7)] hover:text-[#df1b41] hover:bg-white rounded-[6px] shrink-0 transition-colors shadow-sm">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
