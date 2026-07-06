import { useState, useRef, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingCart, Package, Users, ShoppingBag,
  Settings, UserCog, UsersRound, ChevronLeft, ChevronRight,
  Wrench, ClipboardList, BookOpenCheck, Bell, Store, ChevronDown,
  CreditCard, Archive, PackageCheck, Truck, History, User, LogOut, HandCoins, Barcode,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import { useSettingsStore } from '@/stores/settingsStore';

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
  { to: '/barcodes',   icon: <Barcode size={20} />,         label: 'ຈັດການບາໂຄ້ດ' },
  {
    icon: <ShoppingBag size={20} />,
    label: 'ຈັດຊື້',
    basePath: '/purchases',
    children: [
      { to: '/purchases',           icon: <ShoppingBag size={16} />,    label: 'ສ້າງໃບສັ່ງຊື້' },
      { to: '/purchases/receive',   icon: <PackageCheck size={16} />,   label: 'ກວດເຄື່ອງເຂົ້າສາງ' },
      { to: '/purchases/suppliers', icon: <Truck size={16} />,          label: 'ຜູ້ສະໜອງ' },
      { to: '/purchases/history',   icon: <History size={16} />,        label: 'ປະຫວັດນຳເຂົ້າ' },
    ],
  },
  { to: '/finance',        icon: <BookOpenCheck size={20} />, label: 'ລາຍຮັບ-ລາຍຈ່າຍ' },
  { to: '/receivables',   icon: <HandCoins size={20} />,    label: 'ໜີ້ຕ້ອງຮັບ' },
  { to: '/customers',     icon: <Users size={20} />,        label: 'ລູກຄ້າ' },
  { to: '/employees',     icon: <UsersRound size={20} />,   label: 'ພະນັກງານ' },
  {
    icon: <Settings size={20} />,
    label: 'ຕັ້ງຄ່າ',
    basePath: '/settings',
    children: [
      { to: '/settings',               icon: <Store size={16} />,      label: 'ຕັ້ງຄ່າຂໍ້ມູນຮ້ານ' },
      { to: '/settings/payment',       icon: <CreditCard size={16} />, label: 'ຕັ້ງຄ່າການຊຳລະ' },
      { to: '/settings/stock',         icon: <Archive size={16} />,    label: 'ຕັ້ງຄ່າສາງ' },
      { to: '/settings/notifications', icon: <Bell size={16} />,       label: 'ຕັ້ງຄ່າແຈ້ງເຕືອນ' },
    ],
  },
  { to: '/notifications', icon: <Bell size={20} />,         label: 'ແຈ້ງເຕືອນ' },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [openGroups, setOpenGroups] = useState<string[]>(['/settings', '/purchases']);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const { user, logout } = useAuthStore();
  const { shopLogo, shopName } = useSettingsStore();

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function handleLogout() {
    setUserMenuOpen(false);
    logout();
    navigate('/login');
  }

  function toggleGroup(basePath: string) {
    setOpenGroups((prev) =>
      prev.includes(basePath) ? prev.filter((p) => p !== basePath) : [...prev, basePath]
    );
  }

  const linkClass = (isActive: boolean) =>
    cn(
      'flex items-center gap-3 px-3 py-2.5 mx-2 rounded-xl text-sm transition-colors duration-150',
      isActive ? 'bg-red-600 text-white font-medium' : 'text-slate-400 hover:bg-slate-800 hover:text-white',
      collapsed && 'justify-center px-2'
    );

  return (
    <aside
      className={cn(
        'hidden md:flex flex-col bg-slate-900 text-white transition-all duration-200',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      {/* Logo */}
      <div className={cn('flex items-center gap-3 p-4', collapsed && 'justify-center')}>
        <div className="w-8 h-8 bg-red-600 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden">
          {shopLogo
            ? <img src={shopLogo} alt="logo" className="w-full h-full object-cover" />
            : <Wrench size={16} className="text-white" />
          }
        </div>
        {!collapsed && (
          <div>
            <p className="text-sm font-semibold leading-tight text-white">{shopName || 'Systory Spare Parts POS'}</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden">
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
                    'w-full flex items-center gap-3 px-3 py-2.5 mx-2 rounded-xl text-sm transition-colors duration-150',
                    isGroupActive ? 'bg-slate-800 text-white font-medium' : 'text-slate-400 hover:bg-slate-800 hover:text-white',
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
                  <div className="ml-4 mt-0.5 mb-1 border-l border-slate-700/60 pl-2 space-y-0.5">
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
                              ? 'bg-red-600 text-white font-medium'
                              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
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

      {/* Bottom: User + Collapse */}
      <div>
        {/* User info with dropdown */}
        <div ref={userMenuRef} className="relative mx-2 mb-1">
          <div
            onClick={() => setUserMenuOpen(v => !v)}
            className={cn('flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-800 cursor-pointer transition-colors', collapsed && 'justify-center')}
          >
            <div className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center flex-shrink-0">
              <User size={15} className="text-white" />
            </div>
            {!collapsed && (
              <>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white leading-tight truncate">{user?.name ?? 'Admin'}</p>
                  <p className="text-xs text-slate-400 capitalize truncate">{user?.role?.toLowerCase() ?? ''}</p>
                </div>
                <ChevronDown size={14} className={cn('text-slate-500 flex-shrink-0 transition-transform', userMenuOpen && 'rotate-180')} />
              </>
            )}
          </div>

          {/* Dropdown */}
          {userMenuOpen && (
            <div className="absolute bottom-full left-0 right-0 mb-1 bg-white rounded-xl shadow-lg py-1 z-50 overflow-hidden">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
              >
                <LogOut size={15} />
                ອອກຈາກລະບົບ
              </button>
            </div>
          )}
        </div>

        {/* Collapse button */}
        <button
          onClick={onToggle}
          title={collapsed ? 'ຂະຫຍາຍ' : 'ຫຍໍ້'}
          className={cn(
            'w-full flex items-center justify-center gap-2 px-5 py-3 text-slate-500 hover:text-white transition-colors text-sm',
          )}
        >
          {collapsed
            ? <ChevronRight size={16} />
            : <><ChevronLeft size={16} /><span>Collapse</span></>
          }
        </button>

      </div>
    </aside>
  );
}
