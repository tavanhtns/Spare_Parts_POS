import { useState } from 'react';
import { Bell, Package, ShoppingCart, Users, AlertTriangle, CheckCircle2, Trash2, CheckCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

type NotiType = 'stock' | 'sale' | 'customer' | 'system';

interface Notification {
  id: string;
  type: NotiType;
  title: string;
  body: string;
  time: string;
  read: boolean;
}

const INIT: Notification[] = [
  { id: '1', type: 'stock',    title: 'ສິນຄ້າໃກ້ໝົດ',           body: 'ນໍ້າມັນ Castrol 10W40 ເຫຼືອ 2 ກະໂປ່ງ — ຕໍ່ຕ່ຳກວ່າ stock ຕ່ຳສຸດ',  time: '09:15', read: false },
  { id: '2', type: 'sale',     title: 'ການຂາຍໃໝ່',               body: 'ໃບຂາຍ INV-2026-4521 ຈຳນວນ ₭850,000 — ລູກຄ້າ ທ. ສົມຈິດ',         time: '09:02', read: false },
  { id: '3', type: 'stock',    title: 'ສິນຄ້າໝົດ',               body: 'ຜ້າເບຣກໜ້າ Toyota Vios ໝົດສາງແລ້ວ',                              time: '08:47', read: false },
  { id: '4', type: 'customer', title: 'ໜີ້ຄົບກຳນົດ',             body: 'ທ. ວິໄລ ພົມມະ ມີໜີ້ຄ້າງ ₭850,000 ຄົບກຳນົດວັນນີ້',               time: '08:00', read: true  },
  { id: '5', type: 'sale',     title: 'ການຂາຍໃໝ່',               body: 'ໃບຂາຍ INV-2026-4520 ຈຳນວນ ₭1,200,000 — ລູກຄ້າ ນ. ຄຳພູ',         time: 'ມື້ວານ', read: true },
  { id: '6', type: 'system',   title: 'ລະບົບ backup ສຳເລັດ',     body: 'ຂໍ້ມູນໄດ້ຖືກ backup ໄວ້ໃນ cloud ສຳເລັດ',                          time: 'ມື້ວານ', read: true },
  { id: '7', type: 'stock',    title: 'ສິນຄ້າໃກ້ໝົດ',           body: 'ໄສ້ກອງ Honda Jazz ເຫຼືອ 1 ອັນ',                                   time: 'ມື້ວານ', read: true },
  { id: '8', type: 'customer', title: 'ລູກຄ້າໃໝ່',              body: 'ຫ້າງ ຊ່ຽວຊານຍົນ ໄດ້ລົງທະບຽນເປັນລູກຄ້າໃໝ່',                      time: '2 ວັນກ່ອນ', read: true },
];

const TYPE_META: Record<NotiType, { icon: React.ReactNode; color: string; bg: string }> = {
  stock:    { icon: <Package size={16} />,       color: 'text-amber-600',   bg: 'bg-amber-50'   },
  sale:     { icon: <ShoppingCart size={16} />,  color: 'text-brand-600',   bg: 'bg-brand-50'   },
  customer: { icon: <Users size={16} />,         color: 'text-purple-600',  bg: 'bg-purple-50'  },
  system:   { icon: <AlertTriangle size={16} />, color: 'text-slate-500',   bg: 'bg-slate-100'  },
};

type Filter = 'all' | 'unread' | NotiType;

export default function NotificationsPage() {
  const [items, setItems]     = useState<Notification[]>(INIT);
  const [filter, setFilter]   = useState<Filter>('all');

  const unreadCount = items.filter(i => !i.read).length;

  const visible = items.filter(i => {
    if (filter === 'unread') return !i.read;
    if (filter === 'all')    return true;
    return i.type === filter;
  });

  function markRead(id: string) {
    setItems(prev => prev.map(i => i.id === id ? { ...i, read: true } : i));
  }
  function markAllRead() {
    setItems(prev => prev.map(i => ({ ...i, read: true })));
  }
  function remove(id: string) {
    setItems(prev => prev.filter(i => i.id !== id));
  }

  const filters: { key: Filter; label: string }[] = [
    { key: 'all',      label: 'ທັງໝົດ' },
    { key: 'unread',   label: `ຍັງບໍ່ອ່ານ${unreadCount > 0 ? ` (${unreadCount})` : ''}` },
    { key: 'stock',    label: 'ສາງ' },
    { key: 'sale',     label: 'ການຂາຍ' },
    { key: 'customer', label: 'ລູກຄ້າ' },
  ];

  return (
    <div className="max-w-2xl space-y-3">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex gap-1 flex-wrap">
          {filters.map(f => (
            <button key={f.key} onClick={() => setFilter(f.key)}
              className={cn('px-3 py-1.5 text-xs rounded-xl transition-colors',
                filter === f.key
                  ? 'bg-brand-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50')}>
              {f.label}
            </button>
          ))}
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead}
            className="flex items-center gap-1.5 text-xs text-brand-600 hover:text-brand-800 transition-colors">
            <CheckCheck size={14} /> ໝາຍທັງໝົດວ່າອ່ານແລ້ວ
          </button>
        )}
      </div>

      {/* List */}
      <div className="card overflow-hidden divide-y divide-slate-50">
        {visible.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400 gap-3">
            <Bell size={36} className="opacity-30" />
            <p className="text-sm">ບໍ່ມີແຈ້ງເຕືອນ</p>
          </div>
        )}
        {visible.map(item => {
          const m = TYPE_META[item.type];
          return (
            <div key={item.id}
              onClick={() => markRead(item.id)}
              className={cn('flex items-start gap-3 px-4 py-3.5 cursor-pointer transition-colors hover:bg-slate-50',
                !item.read && 'bg-brand-50/40')}>
              {/* Icon */}
              <div className={cn('p-2 rounded-xl flex-shrink-0 mt-0.5', m.bg)}>
                <span className={m.color}>{m.icon}</span>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={cn('text-sm font-medium', !item.read ? 'text-slate-800' : 'text-slate-600')}>
                    {item.title}
                  </p>
                  <span className="text-[10px] text-slate-400 flex-shrink-0 mt-0.5">{item.time}</span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{item.body}</p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 flex-shrink-0 mt-0.5">
                {!item.read && (
                  <button onClick={e => { e.stopPropagation(); markRead(item.id); }}
                    title="ໝາຍວ່າອ່ານແລ້ວ"
                    className="p-1.5 rounded-lg text-brand-400 hover:bg-brand-100 hover:text-brand-600 transition-colors">
                    <CheckCircle2 size={14} />
                  </button>
                )}
                <button onClick={e => { e.stopPropagation(); remove(item.id); }}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>

              {/* Unread dot */}
              {!item.read && (
                <div className="w-2 h-2 rounded-full bg-brand-500 flex-shrink-0 mt-1.5" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
