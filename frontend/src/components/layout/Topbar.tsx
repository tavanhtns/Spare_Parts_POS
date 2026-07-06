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
    <header className="bg-white px-4 h-14 flex items-center gap-3">
      <button
        onClick={onMenuToggle}
        className="md:hidden text-slate-600 hover:bg-slate-50 p-2 rounded-xl transition-colors"
      >
        <Menu size={20} />
      </button>

      <h1 className="text-sm font-semibold text-slate-700 flex-1">{title}</h1>

      <div className="flex items-center gap-1">
        <button onClick={() => navigate('/notifications')}
          className="relative text-slate-400 hover:text-slate-700 p-2 rounded-xl hover:bg-slate-50 transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-500 rounded-full" />
        </button>

        {/* User dropdown */}
        <div ref={ref} className="relative pl-2 ml-1 border-l border-slate-100">
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-slate-50 transition-colors"
          >
            <div className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center">
              <User size={15} className="text-white" />
            </div>
            {user && (
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold text-slate-700 leading-tight">{user.name}</p>
                <p className="text-[10px] text-slate-400 capitalize">{user.role.toLowerCase()}</p>
              </div>
            )}
          </button>

          {open && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-slate-100 rounded-xl shadow-lg py-1 z-50">
              {user && (
                <div className="px-4 py-2.5 border-b border-slate-50">
                  <p className="text-xs font-semibold text-slate-700">{user.name}</p>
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
