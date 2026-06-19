import { useState, useRef, useEffect } from 'react';
import { Bell, LogOut, Menu, User } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useNavigate } from 'react-router-dom';

interface TopbarProps {
  onMenuToggle: () => void;
  title?: string;
}

export function Topbar({ onMenuToggle, title }: TopbarProps) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-brand-100 px-4 h-14 flex items-center gap-3">
      <button
        onClick={onMenuToggle}
        className="md:hidden text-brand-700 hover:bg-brand-50 p-2 rounded-xl transition-colors"
      >
        <Menu size={20} />
      </button>

      <h1 className="text-sm font-semibold text-brand-700 flex-1">{title}</h1>

      <div className="flex items-center gap-1">
        <button className="relative text-slate-500 hover:text-brand-700 p-2 rounded-xl hover:bg-brand-50 transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* User dropdown */}
        <div ref={ref} className="relative pl-2 ml-1 border-l border-brand-100">
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-brand-50 transition-colors"
          >
            <div className="w-8 h-8 rounded-xl bg-brand-100 flex items-center justify-center">
              <User size={16} className="text-brand-700" />
            </div>
            {user && (
              <div className="hidden sm:block text-left">
                <p className="text-xs font-medium text-brand-700 leading-tight">{user.name}</p>
                <p className="text-xs text-slate-500 capitalize">{user.role.toLowerCase()}</p>
              </div>
            )}
          </button>

          {open && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-brand-100 rounded-xl shadow-lg py-1 z-50">
              {user && (
                <div className="px-4 py-2.5 border-b border-brand-50">
                  <p className="text-xs font-semibold text-brand-700">{user.name}</p>
                  <p className="text-xs text-slate-400 capitalize">{user.role.toLowerCase()}</p>
                </div>
              )}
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
      </div>
    </header>
  );
}
