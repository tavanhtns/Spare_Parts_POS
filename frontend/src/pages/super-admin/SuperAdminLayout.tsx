import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Users, Package, LayoutGrid, DollarSign,
  LogOut, ChevronLeft, ChevronRight, Wrench, Bell, LayoutDashboard,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { to: '/super-admin/dashboard', icon: <LayoutDashboard size={19} />, label: 'ໜ້າຫຼັກ' },
  { to: '/super-admin/users',    icon: <Users size={19} />,            label: 'ລົງທະບຽນ' },
  { to: '/super-admin/packages', icon: <Package size={19} />,          label: 'ການຈັດການແພັກເກດ' },
  { to: '/super-admin/assign',   icon: <LayoutGrid size={19} />,       label: 'ປັນແຕ່ງແພັກເກດ' },
  { to: '/super-admin/pricing',  icon: <DollarSign size={19} />,       label: 'ແພັກເກດ ແລະ ລາຄາ' },
];

const activeClass   = 'bg-brand-500 text-white font-medium shadow-sm';
const inactiveClass = 'text-slate-400 hover:bg-slate-800 hover:text-white';

export default function SuperAdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Sidebar */}
      <aside className={cn(
        'hidden md:flex flex-col bg-[#0f1629] text-white transition-all duration-200',
        collapsed ? 'w-16' : 'w-60'
      )}>
        {/* Logo */}
        <div className={cn('flex items-center gap-3 px-4 py-4 border-b border-slate-700/50', collapsed && 'justify-center px-2')}>
          <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
            <Wrench size={17} className="text-white" />
          </div>
          {!collapsed && (
            <div>
              <p className="text-sm font-bold leading-tight text-white">ລະບົບຂາຍຍາດ</p>
              <p className="text-[11px] text-slate-400">POINT OF SALE</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 overflow-y-auto space-y-0.5">
          {NAV_ITEMS.map(item => (
            <NavLink key={item.to} to={item.to} title={item.label}
              className={({ isActive }) => cn(
                'flex items-center gap-3 px-3 py-2.5 mx-2 rounded-xl text-sm transition-colors duration-150',
                isActive ? activeClass : inactiveClass,
                collapsed && 'justify-center px-2'
              )}>
              {item.icon}
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-slate-700/50">
          {!collapsed && (
            <div className="px-4 py-3">
              <p className="text-xs font-semibold text-white">Supervisor</p>
              <p className="text-[10px] font-bold tracking-widest text-slate-400">SUPER ADMIN</p>
              <p className="text-[10px] text-slate-500">VERSION 1.0.0</p>
            </div>
          )}
          <button onClick={() => navigate('/login')}
            className={cn(
              'w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition-colors',
              collapsed && 'justify-center px-2'
            )}
            title="ອອກລະບົບ">
            <LogOut size={19} />
            {!collapsed && <span>ອອກລະບົບ</span>}
          </button>
        </div>

        {/* Collapse toggle */}
        <button onClick={() => setCollapsed(v => !v)}
          className="flex items-center justify-center p-3 border-t border-slate-700/50 text-slate-500 hover:text-white transition-colors"
          title={collapsed ? 'ຂະຫຍາຍ' : 'ຫຍໍ້'}>
          {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
        </button>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="h-14 bg-white border-b border-slate-100 flex items-center justify-between px-5 flex-shrink-0">
          <p className="text-sm font-semibold text-slate-700">Super Admin Panel</p>
          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-xl hover:bg-slate-50 transition-colors text-slate-400">
              <Bell size={18} />
            </button>
            <div className="flex items-center gap-2 pl-3 border-l border-slate-100">
              <div className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center text-white text-xs font-bold">S</div>
              <div>
                <p className="text-xs font-semibold text-slate-700 leading-tight">Supervisor</p>
                <p className="text-[10px] text-slate-400">Super Admin</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-5 bg-slate-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
