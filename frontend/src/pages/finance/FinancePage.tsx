import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  TrendingUp, TrendingDown, Wallet, Plus, Search,
  CalendarDays, Pencil, Trash2, X, Save,
} from 'lucide-react';
import { formatCurrency } from '@/lib/formatters';
import { useSettingsStore } from '@/stores/settingsStore';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

// ---- Types ----
type EntryType = 'INCOME' | 'EXPENSE';

interface FinanceEntry {
  id: string;
  date: string;
  type: EntryType;
  category: string;
  description: string;
  amount: number;
  note?: string;
}

// ---- Mock data ----
let NEXT_ID = 20;
const INIT_DATA: FinanceEntry[] = [
  { id: '1', date: '2026-06-19', type: 'INCOME', category: 'ຍອດຂາຍ', description: 'ຍອດຂາຍປະຈຳວັນ', amount: 4900000, note: '' },
  { id: '2', date: '2026-06-19', type: 'EXPENSE', category: 'ຄ່າສິນຄ້າ', description: 'ຊື້ອາໄຫຼ່ NGK', amount: 1200000, note: 'ຊື້ຈາກບໍລິສັດ A' },
  { id: '3', date: '2026-06-18', type: 'INCOME', category: 'ຍອດຂາຍ', description: 'ຍອດຂາຍປະຈຳວັນ', amount: 3800000, note: '' },
  { id: '4', date: '2026-06-18', type: 'EXPENSE', category: 'ຄ່າໄຟຟ້າ', description: 'ຄ່າໄຟຟ້າເດືອນ ມິຖຸນາ', amount: 450000, note: '' },
  { id: '5', date: '2026-06-18', type: 'EXPENSE', category: 'ຄ່າເຊົ່າ', description: 'ຄ່າເຊົ່າຮ້ານ ເດືອນ ມິຖຸນາ', amount: 2000000, note: '' },
  { id: '6', date: '2026-06-17', type: 'INCOME', category: 'ຍອດຂາຍ', description: 'ຍອດຂາຍປະຈຳວັນ', amount: 5100000, note: '' },
  { id: '7', date: '2026-06-17', type: 'EXPENSE', category: 'ຄ່າສິນຄ້າ', description: 'ຊື້ຜ້າເບຣກ + ຄລັດສ໌', amount: 950000, note: '' },
  { id: '8', date: '2026-06-17', type: 'EXPENSE', category: 'ເງິນເດືອນ', description: 'ເງິນເດືອນພະນັກງານ 3 ຄົນ', amount: 4500000, note: 'ຈ່າຍທຸກວັນທີ 17' },
  { id: '9', date: '2026-06-16', type: 'INCOME', category: 'ຍອດຂາຍ', description: 'ຍອດຂາຍປະຈຳວັນ', amount: 4200000, note: '' },
  { id: '10', date: '2026-06-16', type: 'INCOME', category: 'ອື່ນໆ', description: 'ຄ່າບໍລິການສ້ອມລົດ', amount: 350000, note: '' },
  { id: '11', date: '2026-06-16', type: 'EXPENSE', category: 'ຄ່ານໍ້າ', description: 'ຄ່ານໍ້າປະປາ', amount: 85000, note: '' },
  { id: '12', date: '2026-06-15', type: 'INCOME', category: 'ຍອດຂາຍ', description: 'ຍອດຂາຍປະຈຳວັນ', amount: 6200000, note: '' },
  { id: '13', date: '2026-06-15', type: 'EXPENSE', category: 'ຄ່າໂທລະສັບ', description: 'ຄ່າເນັດ + ໂທລະສັບ', amount: 120000, note: '' },
];

const INCOME_CATEGORIES = ['ຍອດຂາຍ', 'ຄ່າບໍລິການ', 'ດອກເບ້ຍ', 'ອື່ນໆ'];
const EXPENSE_CATEGORIES = ['ຄ່າສິນຄ້າ', 'ເງິນເດືອນ', 'ຄ່າເຊົ່າ', 'ຄ່າໄຟຟ້າ', 'ຄ່ານໍ້າ', 'ຄ່າໂທລະສັບ', 'ຄ່າຂົນສົ່ງ', 'ອື່ນໆ'];

// ---- Form schema ----
const schema = z.object({
  date: z.string().min(1, 'ກະລຸນາເລືອກວັນທີ'),
  type: z.enum(['INCOME', 'EXPENSE']),
  category: z.string().min(1, 'ກະລຸນາເລືອກໝວດໝູ່'),
  description: z.string().min(1, 'ກະລຸນາໃສ່ລາຍລະອຽດ'),
  amount: z.coerce.number().positive('ຈຳນວນຕ້ອງຫຼາຍກວ່າ 0'),
  note: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

// ---- Entry Form Modal ----
function EntryFormModal({
  initial,
  onSave,
  onClose,
}: {
  initial?: FinanceEntry;
  onSave: (data: FormData) => void;
  onClose: () => void;
}) {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: initial
      ? { date: initial.date, type: initial.type, category: initial.category, description: initial.description, amount: initial.amount, note: initial.note }
      : { date: new Date().toISOString().slice(0, 10), type: 'INCOME', category: '', description: '', amount: 0, note: '' },
  });

  const typeWatch = watch('type');
  const categories = typeWatch === 'INCOME' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between px-5 py-4 border-b border-brand-100">
          <h2 className="font-semibold text-brand-700">
            {initial ? 'ແກ້ໄຂລາຍການ' : 'ເພີ່ມລາຍການ'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-brand-50 text-slate-400">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSave)} className="px-5 py-4 space-y-4">
          {/* Type toggle */}
          <div>
            <label className="label">ປະເພດ</label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-brand-50 border border-brand-200 rounded-xl">
              {(['INCOME', 'EXPENSE'] as EntryType[]).map((t) => (
                <label key={t} className={cn(
                  'flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-colors',
                  watch('type') === t ? (t === 'INCOME' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-red-500 text-white shadow-sm') : 'text-slate-500 hover:text-slate-700'
                )}>
                  <input type="radio" value={t} {...register('type')} className="sr-only" />
                  {t === 'INCOME' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                  {t === 'INCOME' ? 'ລາຍຮັບ' : 'ລາຍຈ່າຍ'}
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">ວັນທີ</label>
              <input type="date" {...register('date')} className="input-field" />
              {errors.date && <p className="mt-1 text-xs text-red-600">{errors.date.message}</p>}
            </div>
            <div>
              <label className="label">ໝວດໝູ່</label>
              <select {...register('category')} className="input-field">
                <option value="">-- ເລືອກ --</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category.message}</p>}
            </div>
          </div>

          <div>
            <label className="label">ລາຍລະອຽດ</label>
            <input {...register('description')} placeholder="ລາຍລະອຽດລາຍການ" className="input-field" />
            {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
          </div>

          <div>
            <label className="label">ຈຳນວນເງິນ (ກີບ)</label>
            <div className="relative">
              <input
                type="number"
                min={1}
                {...register('amount')}
                placeholder="0"
                className="input-field pr-12"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">ກີບ</span>
            </div>
            {errors.amount && <p className="mt-1 text-xs text-red-600">{errors.amount.message}</p>}
          </div>

          <div>
            <label className="label">ໝາຍເຫດ (ຖ້າມີ)</label>
            <input {...register('note')} placeholder="ໝາຍເຫດເພີ່ມເຕີມ..." className="input-field" />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="secondary" onClick={onClose}>ຍົກເລີກ</Button>
            <Button type="submit" loading={isSubmitting}>
              <Save size={15} /> ບັນທຶກ
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ---- Detail Modal ----
function EntryDetailModal({
  entry,
  currency,
  onEdit,
  onClose,
}: {
  entry: FinanceEntry;
  currency: 'LAK' | 'THB' | 'USD';
  onEdit: () => void;
  onClose: () => void;
}) {
  const isIncome = entry.type === 'INCOME';
  const fmt = (n: number) => formatCurrency(n, currency);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className={cn('px-5 py-4 rounded-t-2xl flex items-center justify-between', isIncome ? 'bg-emerald-50' : 'bg-red-50')}>
          <div className="flex items-center gap-3">
            <div className={cn('p-2.5 rounded-xl', isIncome ? 'bg-emerald-100' : 'bg-red-100')}>
              {isIncome ? <TrendingUp size={20} className="text-emerald-600" /> : <TrendingDown size={20} className="text-red-500" />}
            </div>
            <div>
              <p className={cn('font-semibold text-base', isIncome ? 'text-emerald-700' : 'text-red-600')}>{entry.category}</p>
              <p className="text-xs text-slate-400">{entry.date}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/60 text-slate-400">
            <X size={18} />
          </button>
        </div>

        {/* Amount */}
        <div className="px-5 py-4 border-b border-slate-100 text-center">
          <p className="text-xs text-slate-400 mb-1">{isIncome ? 'ລາຍຮັບ' : 'ລາຍຈ່າຍ'}</p>
          <p className={cn('text-3xl font-bold', isIncome ? 'text-emerald-600' : 'text-red-500')}>
            {isIncome ? '+' : '-'}{fmt(entry.amount)}
          </p>
        </div>

        {/* Details */}
        <div className="px-5 py-4 space-y-3">
          {[
            { label: 'ລາຍລະອຽດ', value: entry.description },
            { label: 'ໝວດໝູ່', value: entry.category },
            { label: 'ວັນທີ', value: entry.date },
            { label: 'ໝາຍເຫດ', value: entry.note || '—' },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between items-start gap-4">
              <span className="text-xs text-slate-400 shrink-0 w-24">{label}</span>
              <span className="text-sm text-slate-700 font-medium text-right">{value}</span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="px-5 pb-5 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
          >
            ປິດ
          </button>
          <button
            onClick={onEdit}
            className="flex-1 px-4 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors flex items-center justify-center gap-1.5"
          >
            <Pencil size={14} /> ແກ້ໄຂ
          </button>
        </div>
      </div>
    </div>
  );
}

// ---- Main Page ----
export default function FinancePage() {
  const { currency } = useSettingsStore();
  const [entries, setEntries] = useState<FinanceEntry[]>(INIT_DATA);
  const [tab, setTab] = useState<EntryType | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<FinanceEntry | null>(null);
  const [selectedEntry, setSelectedEntry] = useState<FinanceEntry | null>(null);

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      const matchTab = tab === 'ALL' || e.type === tab;
      const matchSearch = !search || e.description.toLowerCase().includes(search.toLowerCase()) || e.category.toLowerCase().includes(search.toLowerCase());
      const matchFrom = !dateFrom || e.date >= dateFrom;
      const matchTo = !dateTo || e.date <= dateTo;
      return matchTab && matchSearch && matchFrom && matchTo;
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [entries, tab, search, dateFrom, dateTo]);

  const stats = useMemo(() => {
    const income = entries.filter(e => e.type === 'INCOME').reduce((s, e) => s + e.amount, 0);
    const expense = entries.filter(e => e.type === 'EXPENSE').reduce((s, e) => s + e.amount, 0);
    return { income, expense, net: income - expense };
  }, [entries]);

  function handleSave(data: FormData) {
    if (editTarget) {
      setEntries(prev => prev.map(e => e.id === editTarget.id ? { ...e, ...data } : e));
    } else {
      setEntries(prev => [{ id: String(++NEXT_ID), ...data, note: data.note ?? '' }, ...prev]);
    }
    setShowForm(false);
    setEditTarget(null);
  }

  function handleDelete(id: string) {
    if (confirm('ຕ້ອງການລຶບລາຍການນີ້?')) {
      setEntries(prev => prev.filter(e => e.id !== id));
    }
  }

  const TABS = [
    { key: 'ALL' as const, label: 'ທັງໝົດ' },
    { key: 'INCOME' as const, label: 'ລາຍຮັບ' },
    { key: 'EXPENSE' as const, label: 'ລາຍຈ່າຍ' },
  ];

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50">
            <TrendingUp size={18} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-xs text-slate-500">ລາຍຮັບລວມ</p>
            <p className="text-xl font-bold text-emerald-600">{formatCurrency(stats.income, currency)}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-red-50">
            <TrendingDown size={18} className="text-red-500" />
          </div>
          <div>
            <p className="text-xs text-slate-500">ລາຍຈ່າຍລວມ</p>
            <p className="text-xl font-bold text-red-500">{formatCurrency(stats.expense, currency)}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className={cn('p-2.5 rounded-xl', stats.net >= 0 ? 'bg-brand-50' : 'bg-amber-50')}>
            <Wallet size={18} className={stats.net >= 0 ? 'text-brand-700' : 'text-amber-600'} />
          </div>
          <div>
            <p className="text-xs text-slate-500">ກຳໄລສຸດທິ</p>
            <p className={cn('text-xl font-bold', stats.net >= 0 ? 'text-brand-700' : 'text-amber-600')}>
              {stats.net >= 0 ? '' : '-'}{formatCurrency(Math.abs(stats.net), currency)}
            </p>
          </div>
        </div>
      </div>

      {/* Filters + Add button */}
      <div className="card p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="ຄົ້ນຫາລາຍການ, ໝວດໝູ່..."
              className="input-field pl-9"
            />
          </div>
          {/* Date From */}
          <div className="relative">
            <CalendarDays size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="input-field pl-9 w-40" />
          </div>
          {/* Date To */}
          <div className="relative">
            <CalendarDays size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="input-field pl-9 w-40" />
          </div>
          <Button onClick={() => { setEditTarget(null); setShowForm(true); }}>
            <Plus size={16} /> ເພີ່ມລາຍການ
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {TABS.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                'px-4 py-1.5 rounded-full text-sm font-medium transition-colors',
                tab === t.key
                  ? t.key === 'INCOME' ? 'bg-emerald-600 text-white'
                  : t.key === 'EXPENSE' ? 'bg-red-500 text-white'
                  : 'bg-brand-700 text-white'
                  : 'bg-brand-50 text-slate-500 hover:bg-brand-100'
              )}
            >
              {t.label}
              {t.key !== 'ALL' && (
                <span className="ml-1.5 text-xs opacity-75">
                  {entries.filter(e => e.type === t.key).length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-100 bg-brand-50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">ວັນທີ</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">ໝວດໝູ່</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">ລາຍລະອຽດ</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500">ປະເພດ</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500">ຈຳນວນເງິນ</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500">ໝາຍເຫດ</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400">ບໍ່ພົບຂໍ້ມູນ</td>
                </tr>
              ) : filtered.map((entry) => (
                <tr key={entry.id} onClick={() => setSelectedEntry(entry)} className="hover:bg-brand-50/50 transition-colors cursor-pointer">
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{entry.date}</td>
                  <td className="px-4 py-3">
                    <span className={cn(
                      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                      entry.type === 'INCOME' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                    )}>
                      {entry.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{entry.description}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={cn(
                      'inline-flex items-center gap-1 text-xs font-medium',
                      entry.type === 'INCOME' ? 'text-emerald-600' : 'text-red-500'
                    )}>
                      {entry.type === 'INCOME'
                        ? <TrendingUp size={13} />
                        : <TrendingDown size={13} />}
                      {entry.type === 'INCOME' ? 'ລາຍຮັບ' : 'ລາຍຈ່າຍ'}
                    </span>
                  </td>
                  <td className={cn(
                    'px-4 py-3 text-right font-semibold whitespace-nowrap',
                    entry.type === 'INCOME' ? 'text-emerald-600' : 'text-red-500'
                  )}>
                    {entry.type === 'INCOME' ? '+' : '-'}{formatCurrency(entry.amount, currency)}
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-xs max-w-32 truncate">{entry.note || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={e => { e.stopPropagation(); setEditTarget(entry); setShowForm(true); }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-brand-700 hover:bg-brand-50 transition-colors"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={e => { e.stopPropagation(); handleDelete(entry.id); }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length > 0 && (
          <div className="px-4 py-3 border-t border-brand-50 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>{filtered.length} ລາຍການ</span>
            <div className="flex gap-4">
              <span className="text-emerald-600 font-medium">
                ລາຍຮັບ: +{formatCurrency(filtered.filter(e => e.type === 'INCOME').reduce((s, e) => s + e.amount, 0), currency)}
              </span>
              <span className="text-red-500 font-medium">
                ລາຍຈ່າຍ: -{formatCurrency(filtered.filter(e => e.type === 'EXPENSE').reduce((s, e) => s + e.amount, 0), currency)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Detail modal */}
      {selectedEntry && !showForm && (
        <EntryDetailModal
          entry={selectedEntry}
          currency={currency}
          onEdit={() => { setEditTarget(selectedEntry); setSelectedEntry(null); setShowForm(true); }}
          onClose={() => setSelectedEntry(null)}
        />
      )}

      {/* Form modal */}
      {showForm && (
        <EntryFormModal
          initial={editTarget ?? undefined}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
        />
      )}
    </div>
  );
}
