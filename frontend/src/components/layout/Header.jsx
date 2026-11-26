import { Link } from 'react-router-dom';
import { SidebarTrigger, useSidebar } from '@/components/ui/sidebar';
import { Bell } from 'lucide-react';
import { LogoIcon } from '@/components/ui/LogoIcon';
import { Button } from '@/components/ui/button';

export default function Header() {
  const { isMobile } = useSidebar();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-[#E5E5E5] bg-white px-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="text-[rgba(0,0,0,0.7)] hover:text-[#000000] hover:bg-[#F5F5F5] rounded-[6px] transition-colors p-2" />
        
        {/* Show SpendWise logo next to the trigger (especially useful on mobile when sidebar is hidden) */}
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity ml-2">
          <LogoIcon className="h-6 w-6 text-black" />
          <span className="text-[17px] font-bold tracking-tight text-black">SpendWise</span>
        </Link>
      </div>
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="relative text-black/70 hover:text-black hover:bg-gray-100 rounded-full transition-colors">
          <Bell className="h-4 w-4" />
          <span className="absolute top-2 right-2.5 h-1.5 w-1.5 rounded-full bg-red-500" />
        </Button>
      </div>
    </header>
  );
}
