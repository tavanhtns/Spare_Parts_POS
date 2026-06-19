import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, Package, BarChart2, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const items = [
  { to: '/dashboard', icon: <LayoutDashboard size={20} />, label: 'Home' },
  { to: '/pos', icon: <ShoppingCart size={20} />, label: 'ຂາຍ' },
  { to: '/inventory', icon: <Package size={20} />, label: 'ຈັດການ' },
  { to: '/reports', icon: <BarChart2 size={20} />, label: 'ລາຍງານ' },
  { to: '/settings', icon: <Settings size={20} />, label: 'ຮ້ານ' },
];

export function BottomNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-brand-100 z-30">
      <div className="flex">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex-1 flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors',
                isActive ? 'text-brand-700' : 'text-slate-400'
              )
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
