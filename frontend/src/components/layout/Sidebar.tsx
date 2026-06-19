import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingCart, Package, Users, ShoppingBag,
  Settings, UserCog, UsersRound, ChevronLeft, ChevronRight,
  Wrench, ClipboardList, BookOpenCheck, Bell, Store, ChevronDown,
  CreditCard, Archive, PackageCheck, Truck, History,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  to: string;
  icon: React.ReactNode;
  label: string;
}

interface NavGroup {
  icon: React.ReactNode;
  label: string;
  basePath: string;
  children: NavItem[];
}

type NavEntry = NavItem | NavGroup;

function isGroup(entry: NavEntry): entry is NavGroup {
  return 'children' in entry;
}

const navEntries: NavEntry[] = [
  { to: '/dashboard',  icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
  { to: '/pos',        icon: <ShoppingCart size={20} />,    label: 'ໜ້າຂາຍ' },
  { to: '/sales',      icon: <ClipboardList size={20} />,   label: 'ປະຫວັດການຂາຍ' },
  { to: '/inventory',  icon: <Package size={20} />,         label: 'ຈັດການສິນຄ້າ' },
  {
    icon: <ShoppingBag size={20} />,
    label: 'ການຊື້',
    basePath: '/purchases',
    children: [
      { to: '/purchases',           icon: <ShoppingBag size={16} />,    label: 'ການຊື້' },
      { to: '/purchases/receive',   icon: <PackageCheck size={16} />,   label: 'ກວດເຄື່ອງເຂົ້າສາງ' },
      { to: '/purchases/suppliers', icon: <Truck size={16} />,          label: 'ຜູ້ສະໜອງ' },
      { to: '/purchases/history',   icon: <History size={16} />,        label: 'ປະຫວັດນຳເຂົ້າ' },
    ],
  },
  { to: '/finance',    icon: <BookOpenCheck size={20} />,   label: 'ລາຍຮັບ-ລາຍຈ່າຍ' },
  { to: '/customers',  icon: <Users size={20} />,           label: 'ລູກຄ້າ' },
  { to: '/employees',  icon: <UsersRound size={20} />,      label: 'ພະນັກງານ' },
  {
    icon: <Settings size={20} />,
    label: 'ຕັ້ງຄ່າ',
    basePath: '/settings',
    children: [
      { to: '/settings',               icon: <Store size={16} />,    label: 'ຂໍ້ມູນຮ້ານ' },
      { to: '/settings/payment',       icon: <CreditCard size={16} />, label: 'ການຊຳລະ' },
      { to: '/settings/stock',         icon: <Archive size={16} />,  label: 'ສາງ' },
      { to: '/settings/notifications', icon: <Bell size={16} />,    label: 'ແຈ້ງເຕືອນ' },
    ],
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();
  const [openGroups, setOpenGroups] = useState<string[]>(['/settings', '/purchases']);

  function toggleGroup(basePath: string) {
    setOpenGroups((prev) =>
      prev.includes(basePath) ? prev.filter((p) => p !== basePath) : [...prev, basePath]
    );
  }

  const linkClass = (isActive: boolean) =>
    cn(
      'flex items-center gap-3 px-4 py-2.5 mx-2 rounded-xl text-sm transition-colors duration-150',
      isActive ? 'bg-white/20 text-white font-medium' : 'text-brand-200 hover:bg-white/10 hover:text-white',
      collapsed && 'justify-center px-2'
    );

  return (
    <aside
      className={cn(
        'hidden md:flex flex-col bg-brand-700 text-white transition-all duration-200',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      {/* Logo */}
      <div className={cn('flex items-center gap-3 p-4 border-b border-brand-500/30', collapsed && 'justify-center')}>
        <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center flex-shrink-0">
          <Wrench size={16} className="text-brand-700" />
        </div>
        {!collapsed && (
          <div>
            <p className="text-sm font-semibold leading-tight">Spare Parts</p>
            <p className="text-xs text-brand-300">POS System</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 overflow-y-auto">
        {navEntries.map((entry) => {
          if (isGroup(entry)) {
            const isGroupActive = location.pathname.startsWith(entry.basePath);
            const isOpen = openGroups.includes(entry.basePath);

            return (
              <div key={entry.basePath}>
                {/* Group header */}
                <button
                  onClick={() => !collapsed && toggleGroup(entry.basePath)}
                  title={entry.label}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-2.5 mx-2 rounded-xl text-sm transition-colors duration-150',
                    isGroupActive ? 'bg-white/20 text-white font-medium' : 'text-brand-200 hover:bg-white/10 hover:text-white',
                    collapsed && 'justify-center px-2',
                    'w-[calc(100%-16px)]'
                  )}
                >
                  {entry.icon}
                  {!collapsed && (
                    <>
                      <span className="flex-1 text-left">{entry.label}</span>
                      <ChevronDown
                        size={14}
                        className={cn('transition-transform duration-200', isOpen && 'rotate-180')}
                      />
                    </>
                  )}
                </button>

                {/* Sub-items */}
                {!collapsed && isOpen && (
                  <div className="ml-4 mt-0.5 mb-1 border-l border-brand-500/40 pl-2 space-y-0.5">
                    {entry.children.map((child) => (
                      <NavLink
                        key={child.to}
                        to={child.to}
                        end
                        title={child.label}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-2.5 px-3 py-2 mx-1 rounded-xl text-sm transition-colors duration-150',
                            isActive
                              ? 'bg-white/20 text-white font-medium'
                              : 'text-brand-200 hover:bg-white/10 hover:text-white'
                          )
                        }
                      >
                        {child.icon}
                        <span>{child.label}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <NavLink
              key={entry.to}
              to={entry.to}
              end={entry.to === '/dashboard'}
              title={entry.label}
              className={({ isActive }) => linkClass(isActive)}
            >
              {entry.icon}
              {!collapsed && <span>{entry.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Toggle */}
      <button
        onClick={onToggle}
        className="flex items-center justify-center p-3 border-t border-brand-500/30 text-brand-300 hover:text-white transition-colors"
        title={collapsed ? 'ຂະຫຍາຍ' : 'ຫຍໍ້'}
      >
        {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
      </button>
    </aside>
  );
}
