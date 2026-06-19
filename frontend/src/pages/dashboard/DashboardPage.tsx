import {
  TrendingUp,
  ShoppingCart,
  Package,
  AlertTriangle,
  ArrowUpRight,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { formatCurrency, formatNumber } from '@/lib/formatters';
import { useSettingsStore } from '@/stores/settingsStore';
import { Badge } from '@/components/ui/Badge';

// ---- Mock data ----
const salesData = [
  { day: 'ຈ', amount: 4200000 },
  { day: 'ອ', amount: 3800000 },
  { day: 'ພ', amount: 5100000 },
  { day: 'ພຫ', amount: 4700000 },
  { day: 'ສ', amount: 6200000 },
  { day: 'ສ', amount: 3100000 },
  { day: 'ອ', amount: 4900000 },
];

const topProducts = [
  { sku: 'OIL-10W40', name: 'ນໍ້າມັນ 10W40', qty: 24, amount: 1200000 },
  { sku: 'FLT-AIR-01', name: 'ກ່ອງກອງອາກາດ', qty: 18, amount: 900000 },
  { sku: 'BRK-PAD-F', name: 'ຜ້າເບຣກໜ້າ', qty: 15, amount: 750000 },
  { sku: 'SPK-NGK-01', name: 'ຫົວທຽນ NGK', qty: 32, amount: 640000 },
  { sku: 'FLT-OIL-02', name: 'ກ່ອງກອງນໍ້າມັນ', qty: 20, amount: 500000 },
];

const lowStockItems = [
  { sku: 'BLT-FAN-02', name: 'ສາຍພານ Fan', current: 2, min: 5 },
  { sku: 'CLT-DISC-01', name: 'ຄລັດສ໌ຈານ', current: 1, min: 3 },
  { sku: 'RAD-CAP-01', name: 'ຝາຣາດຽເຕີ', current: 3, min: 5 },
];

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  positive?: boolean;
  icon: React.ReactNode;
  color: string;
}

function StatCard({ title, value, change, positive, icon, color }: StatCardProps) {
  return (
    <div className="card p-4">
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-xl ${color}`}>{icon}</div>
        <span
          className={`flex items-center gap-1 text-xs font-medium ${
            positive ? 'text-emerald-600' : 'text-red-500'
          }`}
        >
          <ArrowUpRight size={14} className={positive ? '' : 'rotate-180'} />
          {change}
        </span>
      </div>
      <p className="text-xs text-slate-500 mb-0.5">{title}</p>
      <p className="text-xl font-bold text-brand-700">{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { currency } = useSettingsStore();

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="ຍອດຂາຍວັນນີ້"
          value={formatCurrency(4900000, currency)}
          change="12%"
          positive
          icon={<TrendingUp size={18} className="text-brand-700" />}
          color="bg-brand-50"
        />
        <StatCard
          title="ຈຳນວນບິນ"
          value="47"
          change="8%"
          positive
          icon={<ShoppingCart size={18} className="text-emerald-600" />}
          color="bg-emerald-50"
        />
        <StatCard
          title="ສິນຄ້າທັງໝົດ"
          value="1,284"
          change="5%"
          positive
          icon={<Package size={18} className="text-blue-600" />}
          color="bg-blue-50"
        />
        <StatCard
          title="ສິນຄ້າໃກ້ໝົດ"
          value="3"
          change="2 ລາຍການ"
          icon={<AlertTriangle size={18} className="text-amber-600" />}
          color="bg-amber-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Sales Chart */}
        <div className="card p-4 lg:col-span-2">
          <h2 className="text-sm font-semibold text-brand-700 mb-4">ລາຍຮັບ 7 ວັນ</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={salesData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#395886" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#395886" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#D5DEEF" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false}
                tickFormatter={(v) => `${(v / 1_000_000).toFixed(1)}M`} />
              <Tooltip
                formatter={(v: number) => [formatCurrency(v, currency), 'ຍອດຂາຍ']}
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #D5DEEF' }}
              />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="#395886"
                strokeWidth={2}
                fill="url(#grad)"
                dot={{ r: 3, fill: '#395886' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Low Stock Alert */}
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={16} className="text-amber-500" />
            <h2 className="text-sm font-semibold text-brand-700">ສິນຄ້າໃກ້ໝົດ</h2>
          </div>
          <div className="space-y-3">
            {lowStockItems.map((item) => (
              <div key={item.sku} className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-700 leading-tight">{item.name}</p>
                  <p className="text-xs text-slate-400">{item.sku}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-red-600">{item.current} ຊິ້ນ</p>
                  <p className="text-xs text-slate-400">ຕ່ຳສຸດ {item.min}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-4">
          <h2 className="text-sm font-semibold text-brand-700 mb-4">ສິນຄ້າຂາຍດີ Top 5</h2>
          <div className="space-y-2.5">
            {topProducts.map((p, i) => (
              <div key={p.sku} className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-lg bg-brand-50 text-brand-700 text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-700 truncate">{p.name}</p>
                  <p className="text-xs text-slate-400">{formatNumber(p.qty)} ຊິ້ນ</p>
                </div>
                <p className="text-xs font-semibold text-brand-700 whitespace-nowrap">
                  {formatCurrency(p.amount, currency)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Bar Chart */}
        <div className="card p-4">
          <h2 className="text-sm font-semibold text-brand-700 mb-4">ສະຫຼຸບ 6 ເດືອນ</h2>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart
              data={[
                { m: 'ມ.ກ', v: 42 }, { m: 'ກ.ພ', v: 38 }, { m: 'ມ.ນ', v: 51 },
                { m: 'ມ.ສ', v: 47 }, { m: 'ພ.ພ', v: 62 }, { m: 'ມິ.ຖ', v: 49 },
              ]}
              margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#D5DEEF" />
              <XAxis dataKey="m" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} unit="M" />
              <Tooltip
                formatter={(v: number) => [`${v}M ກີບ`, 'ຍອດຂາຍ']}
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #D5DEEF' }}
              />
              <Bar dataKey="v" fill="#395886" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
