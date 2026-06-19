import { useState } from 'react';
import { Download, TrendingUp, ShoppingCart, Package, DollarSign } from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/lib/formatters';
import { useSettingsStore } from '@/stores/settingsStore';

const DAILY_DATA = [
  { date: '13/06', sales: 3800000, cost: 2600000 },
  { date: '14/06', sales: 4200000, cost: 2900000 },
  { date: '15/06', sales: 5100000, cost: 3400000 },
  { date: '16/06', sales: 3600000, cost: 2500000 },
  { date: '17/06', sales: 6200000, cost: 4100000 },
  { date: '18/06', sales: 4900000, cost: 3300000 },
  { date: '19/06', sales: 5500000, cost: 3700000 },
];

const CATEGORY_DATA = [
  { name: 'ນໍ້າມັນ', value: 35 },
  { name: 'ກ່ອງກອງ', value: 20 },
  { name: 'ເບຣກ', value: 18 },
  { name: 'ຈູດໄຟ', value: 15 },
  { name: 'ອື່ນໆ', value: 12 },
];

const COLORS = ['#395886', '#628ECB', '#8AAEE0', '#B1C9EF', '#D5DEEF'];

const PAYMENT_DATA = [
  { method: 'ເງິນສົດ', count: 142, amount: 24500000 },
  { method: 'QR Pay', count: 58, amount: 12300000 },
  { method: 'ໂອນ', count: 31, amount: 8900000 },
  { method: 'ບັດ', count: 12, amount: 4200000 },
];

type Period = '7d' | '30d' | '3m';

export default function ReportsPage() {
  const [period, setPeriod] = useState<Period>('7d');
  const { currency } = useSettingsStore();

  const totalRevenue = DAILY_DATA.reduce((s, d) => s + d.sales, 0);
  const totalCost = DAILY_DATA.reduce((s, d) => s + d.cost, 0);
  const grossProfit = totalRevenue - totalCost;
  const totalOrders = 243;

  return (
    <div className="space-y-4">
      {/* Period & Export */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex gap-1 bg-brand-100 rounded-xl p-1">
          {(['7d', '30d', '3m'] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                period === p ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500 hover:text-brand-700'
              }`}
            >
              {{ '7d': '7 ວັນ', '30d': '30 ວັນ', '3m': '3 ເດືອນ' }[p]}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm"><Download size={14} /> Excel</Button>
          <Button variant="secondary" size="sm"><Download size={14} /> PDF</Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'ລາຍຮັບລວມ', value: formatCurrency(totalRevenue, currency), icon: <TrendingUp size={18} className="text-brand-700" />, color: 'bg-brand-50' },
          { label: 'ຕົ້ນທຶນ', value: formatCurrency(totalCost, currency), icon: <Package size={18} className="text-amber-600" />, color: 'bg-amber-50' },
          { label: 'ກຳໄລຂັ້ນຕົ້ນ', value: formatCurrency(grossProfit, currency), icon: <DollarSign size={18} className="text-emerald-600" />, color: 'bg-emerald-50' },
          { label: 'ຈຳນວນບິນ', value: `${totalOrders} ບິນ`, icon: <ShoppingCart size={18} className="text-blue-600" />, color: 'bg-blue-50' },
        ].map((stat) => (
          <div key={stat.label} className="card p-4">
            <div className={`p-2.5 rounded-xl w-fit mb-3 ${stat.color}`}>{stat.icon}</div>
            <p className="text-xs text-slate-500 mb-0.5">{stat.label}</p>
            <p className="text-lg font-bold text-brand-700">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Revenue vs Cost */}
        <div className="card p-4">
          <h2 className="text-sm font-semibold text-brand-700 mb-4">ລາຍຮັບ vs ຕົ້ນທຶນ</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={DAILY_DATA} margin={{ left: -20, right: 4, top: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D5DEEF" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v/1000000).toFixed(1)}M`} />
              <Tooltip
                formatter={(v: number, name: string) => [formatCurrency(v, currency), name === 'sales' ? 'ລາຍຮັບ' : 'ຕົ້ນທຶນ']}
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
              />
              <Legend formatter={(v) => v === 'sales' ? 'ລາຍຮັບ' : 'ຕົ້ນທຶນ'} wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="sales" fill="#395886" radius={[4, 4, 0, 0]} />
              <Bar dataKey="cost" fill="#B1C9EF" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category Pie */}
        <div className="card p-4">
          <h2 className="text-sm font-semibold text-brand-700 mb-4">ຍອດຂາຍຕາມໝວດ</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={CATEGORY_DATA}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
                label={({ name, value }) => `${name} ${value}%`}
                labelLine={false}
              >
                {CATEGORY_DATA.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => [`${v}%`, 'ສ່ວນແບ່ງ']} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Payment methods */}
      <div className="card p-4">
        <h2 className="text-sm font-semibold text-brand-700 mb-3">ສະຫຼຸບວິທີຊຳລະ</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-100">
                <th className="text-left text-xs font-medium text-slate-500 p-2">ວິທີ</th>
                <th className="text-right text-xs font-medium text-slate-500 p-2">ຈຳນວນ</th>
                <th className="text-right text-xs font-medium text-slate-500 p-2">ຍອດ</th>
                <th className="text-right text-xs font-medium text-slate-500 p-2">%</th>
              </tr>
            </thead>
            <tbody>
              {PAYMENT_DATA.map((pm) => {
                const total = PAYMENT_DATA.reduce((s, p) => s + p.amount, 0);
                const pct = Math.round((pm.amount / total) * 100);
                return (
                  <tr key={pm.method} className="border-b border-brand-50">
                    <td className="p-2 font-medium text-slate-700">{pm.method}</td>
                    <td className="p-2 text-right text-slate-500">{pm.count} ບິນ</td>
                    <td className="p-2 text-right font-semibold text-brand-700">{formatCurrency(pm.amount, currency)}</td>
                    <td className="p-2 text-right text-slate-500">{pct}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
