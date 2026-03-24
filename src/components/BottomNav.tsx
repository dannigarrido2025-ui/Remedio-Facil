import { Home, Pill, History, Users, Settings, StickyNote, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cn } from '../lib/utils';
import type { ElementType } from 'react';

type NavItem = {
  id: string;
  label: string;
  icon: ElementType;
  adminOnly?: boolean;
};

const navItems: NavItem[] = [
  { id: 'home', label: 'Hoje', icon: Home },
  { id: 'meds', label: 'Remédios', icon: Pill },
  { id: 'history', label: 'Histórico', icon: History },
  { id: 'notes', label: 'Notas', icon: StickyNote },
  { id: 'profiles', label: 'Perfis', icon: Users },
  { id: 'cuidadores', label: 'Equipe', icon: ShieldCheck, adminOnly: true },
  { id: 'settings', label: 'Ajustes', icon: Settings },
];

export function BottomNav({ activeTab, onTabChange }: { activeTab: string; onTabChange: (id: string) => void }) {
  const { highContrast, currentUser } = useApp();

  const filteredItems = navItems.filter(item => !item.adminOnly || currentUser?.role === 'admin');

  return (
    <nav className={cn(
      "fixed bottom-0 left-0 right-0 h-20 bg-white/80 backdrop-blur-lg border-t border-gray-100 flex items-center justify-around px-2 pb-safe z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]",
      highContrast && "bg-black border-white text-white"
    )}>
      {filteredItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={cn(
              "flex flex-col items-center justify-center w-full h-full gap-1 transition-all relative",
              isActive ? "text-green-600" : "text-gray-400",
              highContrast && isActive && "text-yellow-400",
              highContrast && !isActive && "text-gray-500"
            )}
          >
            {isActive && (
              <div className="absolute top-0 w-12 h-1 bg-green-600 rounded-full" />
            )}
            <Icon size={isActive ? 28 : 24} strokeWidth={isActive ? 2.5 : 2} />
            <span className={cn(
              "text-[10px] font-bold uppercase tracking-wider",
              isActive ? "opacity-100" : "opacity-60"
            )}>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
