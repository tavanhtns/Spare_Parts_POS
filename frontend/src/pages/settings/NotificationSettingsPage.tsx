import { useState } from 'react';
import { Save, Bell, ShoppingCart, Package, AlertTriangle, Receipt } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface NotifSetting {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  enabled: boolean;
  sound: boolean;
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
        checked ? 'bg-brand-500' : 'bg-slate-200'
      }`}
    >
      <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }`} />
    </button>
  );
}

export default function NotificationSettingsPage() {
  const [settings, setSettings] = useState<NotifSetting[]>([
    {
      id: 'new_sale',
      icon: <ShoppingCart size={18} className="text-emerald-600" />,
      title: 'ການຂາຍໃໝ່',
      description: 'ແຈ້ງເຕືອນທຸກຄັ້ງທີ່ມີການຂາຍສຳເລັດ',
      enabled: true,
      sound: true,
    },
    {
      id: 'low_stock',
      icon: <Package size={18} className="text-amber-600" />,
      title: 'ສິນຄ້າໃກ້ໝົດ',
      description: 'ແຈ້ງເຕືອນເມື່ອສິນຄ້າຕ່ຳກວ່າຈຳນວນຂັ້ນຕ່ຳ',
      enabled: true,
      sound: false,
    },
    {
      id: 'out_of_stock',
      icon: <AlertTriangle size={18} className="text-red-500" />,
      title: 'ສິນຄ້າໝົດ',
      description: 'ແຈ້ງເຕືອນທັນທີເມື່ອສິນຄ້າໝົດ stock',
      enabled: true,
      sound: true,
    },
    {
      id: 'daily_summary',
      icon: <Receipt size={18} className="text-brand-600" />,
      title: 'ສະຫຼຸບປະຈຳວັນ',
      description: 'ສົ່ງສະຫຼຸບຍອດຂາຍທຸກສິ້ນວັນ 20:00',
      enabled: false,
      sound: false,
    },
  ]);

  function toggle(id: string, field: 'enabled' | 'sound') {
    setSettings(prev => prev.map(s => s.id === id ? { ...s, [field]: !s[field] } : s));
  }

  function handleSave() {
    toast.success('ບັນທຶກການຕັ້ງຄ່າແຈ້ງເຕືອນສຳເລັດ');
  }

  return (
    <div className="max-w-2xl space-y-4">
      <div className="card p-5 space-y-1">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-brand-50">
              <Bell size={18} className="text-brand-700" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-brand-700">ການແຈ້ງເຕືອນ</h2>
              <p className="text-xs text-slate-400">ຈັດການການແຈ້ງເຕືອນຂອງລະບົບ</p>
            </div>
          </div>
          <Button onClick={handleSave} size="sm">
            <Save size={14} /> ບັນທຶກ
          </Button>
        </div>

        <div className="divide-y divide-brand-50">
          {settings.map((s) => (
            <div key={s.id} className="py-4 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-slate-50 mt-0.5">{s.icon}</div>
                <div>
                  <p className="text-sm font-medium text-slate-700">{s.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{s.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-6 flex-shrink-0">
                <div className="text-center">
                  <p className="text-xs text-slate-400 mb-1.5">ເປີດ</p>
                  <Toggle checked={s.enabled} onChange={() => toggle(s.id, 'enabled')} />
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-400 mb-1.5">ສຽງ</p>
                  <Toggle
                    checked={s.sound && s.enabled}
                    onChange={() => toggle(s.id, 'sound')}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
